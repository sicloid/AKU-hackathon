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
  assert.equal(r.optimize.transferler.length, 0);
  assert.ok(r.optimize.plan_disi.every((x) => x.neden === "inceleme_bekliyor"));
});

test("asbest riski varsa malzeme uzmana ayrılır", () => {
  const r = planla([{ ...ORNEKLER.moloz, uygunluk: "onayli" }], DEMO_TESISLER);
  assert.ok(r.optimize.transferler.every((t) => t.malzeme === "karisik_diger"));
  assert.ok(r.optimize.plan_disi.some((x) => x.neden === "tehlike_uzman_gerekli"));
});

test("kapasite aşılmaz", () => {
  const r = planla([onayli(ORNEKLER.moloz)], DEMO_TESISLER);
  for (const t of DEMO_TESISLER) for (const k of t.kabul) {
    const alinan = r.optimize.transferler.filter((x) => x.tesis_id === t.id && x.malzeme === k.malzeme).reduce((s, x) => s + x.kg, 0);
    assert.ok(alinan <= k.kapasite_kg, `${t.id} ${k.malzeme}`);
  }
});

test("optimize plan sıra planından daha fazla ton-km üretmez", () => {
  const r = planla([onayli(ORNEKLER.moloz), onayli(ORNEKLER.ithal), onayli(ORNEKLER.gida)], DEMO_TESISLER);
  assert.ok(r.optimize.ton_km <= r.sira.ton_km);
});

test("mesafe simetrik ve sıfırdan büyük", () => {
  const a = { il: "A", lat: 41.2, lng: 32.6 }, b = { il: "B", lat: 36.2, lng: 36.1 };
  assert.equal(mesafeKm(a, b), mesafeKm(b, a));
  assert.ok(mesafeKm(a, b) > 500);
});
