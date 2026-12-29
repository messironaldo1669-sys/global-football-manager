import assert from "node:assert/strict";
import { parseSquad } from "./lib/wikipedia-squad-parser.mjs";

const likely = name => /^[\p{L}][\p{L} .'-]{1,70}$/u.test(name) && !/^(?:First team|Team)$/i.test(name);
const plainTextTable = `== Squad ==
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
`;
const parsed = parseSquad(plainTextTable, likely);
assert.equal(parsed.length, 11, "plain-text player names in a standard squad table should be parsed");
assert.equal(parsed[0].name, "Ahmet Doğan Yıldırım");
assert.equal(parsed[0].position, "GK");
assert.equal(parsed.find(player => player.name === "Mohamed Salah")?.position, "FW");

const linkedTable = `== Squad ==
{| class="wikitable"
|-
! No. !! Pos. !! Nation !! Player
|-
| 1 || GK || [[Turkey|TUR]] || [[Uğurcan Çakır]]
|-
| 2 || DF || [[Turkey|TUR]] || [[Wilfried Singo]]
|-
|}
`;
const linked = parseSquad(linkedTable, likely);
assert.equal(linked.length, 2);
assert.equal(linked[0].name, "Uğurcan Çakır");
const nestedTemplateTable = `== Squad ==
{| class="wikitable"
|-
! No. !! Pos. !! Player
|-
| 4 || GK || {{flagicon|Brazil}} [[Alisson]] (vice-captain)
|-
| 4 || DF || {{small|captain}} [[Virgil van Dijk]]
|-
|}
`;
const nested = parseSquad(nestedTemplateTable, likely);
assert.equal(nested.length, 2, "nested templates and captain labels must not corrupt player names");
assert.equal(nested[0].name, "Alisson");
assert.equal(nested[1].name, "Virgil van Dijk");
const annotationTable = `== Squad ==
{| class="wikitable"
|-
! No. !! Pos. !! Player
|-
| 1 || GK || [[Alisson Becker]] ({{nowrap|[[vice-captain]]}})
|-
| 4 || DF || [[Virgil van Dijk]] ({{nowrap|[[captain]]}})
|-
|}
`;
const annotations = parseSquad(annotationTable, likely);
assert.deepEqual(annotations.map(player => player.name), ["Alisson Becker", "Virgil van Dijk"],
  "player links must win over linked captain annotations");
const sortNameTable = `== Squad ==
{| class="wikitable"
|-
! No. !! Pos. !! Player
|-
| 1 || GK || {{sortname|Alisson Becker}} ({{nowrap|[[vice-captain]]}})
|-
| 4 || DF || {{sortname|Virgil|van Dijk}} ({{nowrap|[[captain]]}})
|-
|}
`;
const sortNames = parseSquad(sortNameTable, likely);
assert.deepEqual(sortNames.map(player => player.name), ["Alisson Becker", "Virgil van Dijk"],
  "sortname templates must preserve player names while dropping role labels");
const singlePipeTable = `== First-team squad ==
{| class="wikitable sortable"
|- 
! style="background:#D10A11" | No. !! style="background:#D10A11" | Player !! Nationality !! Position(s)
|- 
| 1 | [[Alisson Becker]] ''([[Captain (association football)|vice-captain]])'' | {{flagicon|BRA}} | [[Goalkeeper (association football)|GK]]
|- 
| 2 | [[Joe Gomez]] ''([[Captain (association football)|vice-captain]])'' | {{flagicon|ENG}} | [[Defender (association football)#Centre-back|CB]]
|- 
| 4 | [[Virgil van Dijk]] ''([[Captain (association football)|captain]])'' | {{flagicon|NED}} | [[Defender (association football)#Centre-back|CB]]
|}`;
const singlePipe = parseSquad(singlePipeTable, likely);
assert.deepEqual(singlePipe.map(player => player.name), ["Alisson Becker", "Joe Gomez", "Virgil van Dijk"],
  "single-pipe tables with nested wikilinks must retain actual players and ignore captain labels");
assert.deepEqual(singlePipe.map(player => player.position), ["GK", "CB", "CB"]);





const template = `== First-team squad ==
{{football squad player|pos=GK|name=[[Keeper Example]]|nat=Country}}
{{football squad player|pos=DF|name=[[Defender Example]]|nat=Country}}
`;
const templated = parseSquad(template, likely);
assert.equal(templated.length, 2);
assert.equal(templated[0].position, "GK");
console.log("Wikipedia squad parser checks passed.");
