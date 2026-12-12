// Çalıştır: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { planla, mesafeKm } from "./index.ts";
import { ORNEKLER } from "../../data/ornekler.ts";
import { DEMO_TESISLER } from "../../data/tesisler.ts";
import type { AtikPasaportu } from "../types";

const onayli = (p: AtikPasaportu): AtikPasaportu => ({ ...p, uygunluk: "onayli", tehlikeler: [] });

test("incelemedeki pasaport plana girmez", () => {
  const r = planla([ORNEKLER.moloz], DEMO_TESISLER);
  assert.equal(r.plan.transferler.length, 0);
  assert.ok(r.plan.plan_disi.every((x) => x.neden === "inceleme_bekliyor"));
});

test("asbest riski varsa malzeme uzmana ayrılır", () => {
  const r = planla([{ ...ORNEKLER.moloz, uygunluk: "onayli" }], DEMO_TESISLER);
  assert.ok(r.plan.transferler.every((t) => t.malzeme === "karisik_diger"));
  assert.ok(r.plan.plan_disi.some((x) => x.neden === "tehlike_uzman_gerekli"));
});

test("kapasite aşılmaz", () => {
  const r = planla([onayli(ORNEKLER.moloz)], DEMO_TESISLER);
  for (const t of DEMO_TESISLER) for (const k of t.kabul) {
    const alinan = r.plan.transferler.filter((x) => x.tesis_id === t.id && x.malzeme === k.malzeme).reduce((s, x) => s + x.kg, 0);
    assert.ok(alinan <= k.kapasite_kg, `${t.id} ${k.malzeme}`);
  }
});

test("her malzeme en yakın uygun tesise gider", () => {
  const r = planla([onayli(ORNEKLER.moloz)], DEMO_TESISLER);
  const beton = r.plan.transferler.find((t) => t.malzeme === "beton");
  const enYakin = Math.min(...r.plan.transferler.filter((t) => t.malzeme === "beton").map((t) => t.mesafe_km));
  assert.ok(beton && beton.mesafe_km === enYakin);
});

test("mesafe simetrik ve sıfırdan büyük", () => {
  const a = { il: "A", lat: 41.2, lng: 32.6 }, b = { il: "B", lat: 36.2, lng: 36.1 };
  assert.equal(mesafeKm(a, b), mesafeKm(b, a));
  assert.ok(mesafeKm(a, b) > 500);
});
