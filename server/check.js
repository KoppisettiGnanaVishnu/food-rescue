// Quick check of the main flow. Start the server first, then run: node check.js
const BASE = "http://localhost:5001/api";

async function call(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

function check(name, passed) {
  console.log(passed ? "PASS" : "FAIL", "-", name);
}

async function main() {
  const org = (name, type, latitude, longitude) =>
    call("POST", "/organisations", { name, type, phone: "9000000000", latitude, longitude });

  const donor = (await org("Demo Hostel Mess", "donor", 31.2536, 75.7036)).data;
  const ngo1 = (await org("Demo Helping Hands", "ngo", 31.224, 75.7708)).data;
  const ngo2 = (await org("Demo Food For All", "ngo", 31.26, 75.71)).data;
  check("organisations created", donor._id && ngo1._id && ngo2._id);

  const inHours = (h) => new Date(Date.now() + h * 60 * 60 * 1000);
  const post = (hours) =>
    call("POST", "/listings", { donorId: donor._id, foodName: "Rice and dal", meals: 40, safeUntil: inHours(hours) });

  check("past safe time is rejected", (await post(-1)).status === 400);
  const listing = (await post(3)).data;

  const nearby = await call("GET", `/listings/nearby?ngoId=${ngo1._id}`);
  const found = Array.isArray(nearby.data) && nearby.data.find((l) => l._id === listing._id);
  check("nearby search finds the food with a distance", found && found.distanceKm > 0);

  const claims = await Promise.all(
    [ngo1, ngo2].map((ngo) => call("PATCH", `/listings/${listing._id}/claim`, { ngoId: ngo._id }))
  );
  const winners = claims.filter((c) => c.status === 200);
  check("two NGOs claim together, only one wins", winners.length === 1);

  const collect = (code) =>
    call("PATCH", `/listings/${listing._id}/collect`, { donorId: donor._id, code });
  check("wrong pickup code is rejected", (await collect("0000")).status === 400);
  check("correct pickup code works", (await collect(winners[0]?.data.pickupCode)).status === 200);
  check("meals saved are counted", (await call("GET", "/listings/stats")).data.mealsSaved >= 40);
}

main().catch((err) => console.error("Could not run:", err.message));
