/**
 * A provider checks licence keys with whoever sold them.
 *   activate(key, machine) → { plan, email, until, instanceId, seats }
 *   validate(key, instanceId) → same shape, or { revoked: true, reason }
 *   deactivate(key, instanceId)
 * Errors are thrown as LicenseProblem with a message for the musician.
 */
export class LicenseProblem extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const toUnix = (iso) => (iso ? Math.floor(Date.parse(iso) / 1000) : null);

/** Plan from the Lemon Squeezy variant: explicit map first, then its name. */
function planFor(meta, planMap) {
  const byId = planMap[String(meta?.variant_id)];
  if (byId) return byId;
  const name = `${meta?.variant_name || ""} ${meta?.product_name || ""}`.toLowerCase();
  if (/fundador|founder/.test(name)) return "founder";
  if (/vida|lifetime|perpetu/.test(name)) return "lifetime";
  if (/anual|annual|year|año/.test(name)) return "annual";
  if (/mensual|month|mes/.test(name)) return "monthly";
  return "lifetime";
}

/** https://docs.lemonsqueezy.com/api/license-api — no API key needed. */
export function lemonSqueezy({ planMap = {}, storeId = null, fetchImpl = fetch } = {}) {
  async function call(path, params) {
    let res;
    try {
      res = await fetchImpl(`https://api.lemonsqueezy.com/v1/licenses/${path}`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(params),
      });
    } catch {
      throw new LicenseProblem("No se pudo contactar al sistema de pagos. Intenta de nuevo.", 502);
    }
    const body = await res.json().catch(() => ({}));
    if (storeId && body?.meta?.store_id && String(body.meta.store_id) !== String(storeId)) {
      throw new LicenseProblem("Esa clave no es de DAW Remote.", 403);
    }
    return body;
  }
  const shape = (body) => ({
    plan: planFor(body.meta, planMap),
    email: body.meta?.customer_email || null,
    until: toUnix(body.license_key?.expires_at),
    seats: body.license_key?.activation_limit ?? null,
    status: body.license_key?.status,
  });
  return {
    name: "lemonsqueezy",
    async activate(key, machine) {
      const body = await call("activate", { license_key: key, instance_name: `${machine.name} (${machine.id.slice(0, 8)})` });
      if (!body.activated) throw new LicenseProblem(body.error || "No se pudo activar la clave.", 403);
      return { ...shape(body), instanceId: body.instance?.id };
    },
    async validate(key, instanceId) {
      const body = await call("validate", { license_key: key, instance_id: instanceId });
      if (!body.valid || !["active", "inactive"].includes(body.license_key?.status)) {
        return { revoked: true, reason: body.error || `Licencia ${body.license_key?.status || "no válida"}` };
      }
      return shape(body);
    },
    async deactivate(key, instanceId) {
      await call("deactivate", { license_key: key, instance_id: instanceId });
    },
  };
}

/**
 * Keys made by this server (`DAWR-…`): for you, testers, gifts or partners.
 * Created with tools/new-key.mjs and stored in the database.
 */
export function ownKeys(store) {
  const shape = (k) => ({ plan: k.plan || "lifetime", email: k.email || null, until: k.until ?? null, seats: k.seats ?? 2 });
  return {
    name: "own",
    async activate(key) {
      const k = await store.getDevKey(key);
      if (!k || k.revoked) throw new LicenseProblem("Esa clave no existe o fue desactivada.", 403);
      return { ...shape(k), instanceId: `own-${Date.now()}` };
    },
    async validate(key) {
      const k = await store.getDevKey(key);
      if (!k || k.revoked) return { revoked: true, reason: "Licencia desactivada" };
      return shape(k);
    },
    async deactivate() {},
  };
}

/**
 * Polar (polar.sh) licence keys — the "License Keys" benefit, limit 2 activations.
 * https://polar.sh/docs/features/benefits/validate-license-keys
 *   orgId        POLAR_ORG_ID (required)
 *   accessToken  POLAR_ACCESS_TOKEN (optional, scopes license_keys:write + orders:read):
 *                uses the server endpoints and reads the order to tell the plan.
 *                Without it the public customer-portal endpoints are used.
 * Polar enforces the activation limit. A refunded order or an ended
 * subscription revokes the key: validate() then answers 404 → revoked.
 */
export function polar({ orgId, accessToken = null, fetchImpl = fetch } = {}) {
  const base = "https://api.polar.sh/v1";
  const lk = accessToken ? `${base}/license-keys` : `${base}/customer-portal/license-keys`;
  const auth = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};

  async function call(url, { method = "POST", body } = {}) {
    let res;
    try {
      res = await fetchImpl(url, {
        method,
        headers: { Accept: "application/json", "Content-Type": "application/json", ...auth },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new LicenseProblem("No se pudo contactar al sistema de pagos. Intenta de nuevo.", 502);
    }
    const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
    return { status: res.status, data };
  }

  /** Plan from the customer's newest order (needs the access token). */
  async function planOf(customerId) {
    if (!accessToken || !customerId) return null;
    try {
      const q = new URLSearchParams({ organization_id: orgId, customer_id: customerId, sorting: "-created_at", limit: "10" });
      const { status, data } = await call(`${base}/orders/?${q}`, { method: "GET" });
      if (status !== 200) return null;
      const order = (data.items || []).find((o) => o.paid !== false) || data.items?.[0];
      if (!order) return null;
      const p = order.product || {};
      const interval = p.recurring_interval || order.subscription?.recurring_interval;
      let plan = planFor({ product_name: p.name }, {});
      if (interval === "month") plan = "monthly";
      else if (interval === "year") plan = "annual";
      if (plan === "lifetime" && order.discount_id) plan = "founder";
      return plan;
    } catch {
      return null;
    }
  }

  const shape = async (k) => ({
    plan: (await planOf(k.customer_id)) || "lifetime",
    email: k.customer?.email || null,
    until: toUnix(k.expires_at),
    seats: k.limit_activations ?? null,
    status: k.status,
  });

  async function check(key, activationId) {
    return call(`${lk}/validate`, { body: { key, organization_id: orgId, ...(activationId ? { activation_id: activationId } : {}) } });
  }

  return {
    name: "polar",
    async activate(key, machine) {
      if (!orgId) throw new LicenseProblem("Las licencias todavía no están configuradas. Escríbenos a soporte.", 503);
      const label = `${machine.name} (${machine.id.slice(0, 8)})`.slice(0, 100);
      const { status, data } = await call(`${lk}/activate`, {
        body: { key, organization_id: orgId, label, meta: { machine: machine.id.slice(0, 32), platform: machine.platform || "" } },
      });
      if (status === 403) {
        throw new LicenseProblem("Esta clave ya está activada en 2 computadoras. Desactiva una desde la otra computadora o desde tu cuenta de Polar.", 403);
      }
      if (status === 404) throw new LicenseProblem("Esa clave no existe, fue reembolsada o venció.", 403);
      if (status !== 200 && status !== 201) {
        throw new LicenseProblem(typeof data.detail === "string" ? data.detail : "No se pudo activar la clave.", status >= 500 ? 502 : 403);
      }
      const instanceId = data.id;
      const v = await check(key, instanceId);
      const k = v.status === 200 ? v.data : data.license_key || {};
      return { ...(await shape(k)), instanceId };
    },
    async validate(key, instanceId) {
      const { status, data } = await check(key, instanceId);
      if (status === 404) return { revoked: true, reason: "La licencia fue cancelada, reembolsada o venció" };
      if (status !== 200) throw new LicenseProblem("No se pudo verificar la licencia", 502);
      if (data.status && data.status !== "granted") return { revoked: true, reason: `Licencia ${data.status}` };
      return shape(data);
    },
    async deactivate(key, instanceId) {
      if (instanceId) await call(`${lk}/deactivate`, { body: { key, organization_id: orgId, activation_id: instanceId } });
    },
  };
}
