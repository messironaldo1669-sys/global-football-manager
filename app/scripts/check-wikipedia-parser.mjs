import assert from "node:assert/strict";
import { parseSquad } from "./lib/wikipedia-squad-parser.mjs";

const likely = name => /^[\p{L}][\p{L} .'-]{1,70}$/u.test(name) && !/^(?:First team|Team)$/i.test(name);
const plainTextTable = String.raw\`== Squad ==
{| class="wikitable"
|-
! No. !! Pos. !! Nation !! Player
|-
| 1 || GK || TUR || Ahmet Doğan Yıldırım
|-
| 3 || MF || FRA || Batista Mendy
|-
| 4 || DF || TUR || Samet Akaydin
|-
| 5 || MF || TUR || Okay Yokuşlu
|-
| 6 || MF || BRA || Fabinho
|-
| 7 || MF || ALB || Ernest Muçi
|-
| 8 || MF || MAR || Benjamin Bouchouari
|-
| 9 || FW || GBS || Franculino
|-
| 10 || FW || EGY || Mohamed Salah
|-
| 11 || MF || TUR || Ozan Tufan
|-
| 14 || FW || TUR || Umut Nayir
|-
|}
\`;
const parsed = parseSquad(plainTextTable, likely);
assert.equal(parsed.length, 11, "plain-text player names in a standard squad table should be parsed");
assert.equal(parsed[0].name, "Ahmet Doğan Yıldırım");
assert.equal(parsed[0].position, "GK");
assert.equal(parsed.find(player => player.name === "Mohamed Salah")?.position, "FW");

const linkedTable = String.raw\`== Squad ==
{| class="wikitable"
|-
! No. !! Pos. !! Nation !! Player
|-
| 1 || GK || [[Turkey|TUR]] || [[Uğurcan Çakır]]
|-
| 2 || DF || [[Turkey|TUR]] || [[Wilfried Singo]]
|-
|}
\`;
const linked = parseSquad(linkedTable, likely);
assert.equal(linked.length, 2);
assert.equal(linked[0].name, "Uğurcan Çakır");

const template = String.raw\`== First-team squad ==
{{football squad player|pos=GK|name=[[Keeper Example]]|nat=Country}}
{{football squad player|pos=DF|name=[[Defender Example]]|nat=Country}}
\`;
const templated = parseSquad(template, likely);
assert.equal(templated.length, 2);
assert.equal(templated[0].position, "GK");
console.log("Wikipedia squad parser checks passed.");
