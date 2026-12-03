(function () {
  "use strict";
  if (window.__RE_APP) return; window.__RE_APP = true;
  var D = window.__RE_DATA, M = D.meta, ALL = D.LIST.slice();
  var LS = "re-v20-user";
  var S = { kind: "전체", band: "전체", sort: "cash", my: ["all"], fund: "전체", room: "전체", area: "84+97", rentlim: "전체", open: {} };
  try {
    var sv = JSON.parse(localStorage.getItem("re-v20-ui") || "null");
    if (sv) Object.assign(S, sv, { open: {} });
    if (!S.my || !S.my.length || S.my.indexOf("b45") >= 0 || S.my.indexOf("b50") >= 0) S.my = ["all"];
    if (S.fund !== "le50" && S.fund !== "gt50") S.fund = "전체";
  } catch (e) {}
  function saveUI() { try { var c = Object.assign({}, S); delete c.open; localStorage.setItem("re-v20-ui", JSON.stringify(c)); } catch (e) {} }
  function userList() { try { return JSON.parse(localStorage.getItem(LS) || "[]"); } catch (e) { return []; } }
  var CIRC = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳";
  function won(man) { return Math.round(man * 10000).toLocaleString("ko-KR") + "원"; }
  function eok(man) { if (man >= 10000) { var v = Math.round(man / 100) / 100; return v.toFixed(2) + "억"; } return man.toLocaleString("ko-KR") + "만"; }
  function eokS(man) { if (man >= 10000) { return (Math.round(man / 100) / 100).toFixed(2).replace(/\.?0+$/, "") + "억"; } return man.toLocaleString("ko-KR") + "만"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function md(d) { if (!d) return ""; var p = d.split("-"); return +p[1] + "/" + +p[2]; }
  // 사용자 직접 입력 매물: 중개보수·인지세만 계산(보증료·적정가는 다음 자동 갱신 때 [미확인])
  function brkLease(t) { var w = t * 10000, r, cap = null; if (w < 5e7) { r = .005; cap = 20; } else if (w < 1e8) { r = .004; cap = 30; } else if (w < 6e8) r = .003; else if (w < 12e8) r = .004; else r = .005; var f = t * r; if (cap && f > cap) f = cap; return f * 1.1; }
  function stamp(d) { return d <= 1000 ? 0 : d <= 3000 ? 1 : d <= 5000 ? 2 : d <= 10000 ? 3.5 : 7.5; }
  function fromUser(u, i) {
    var dep = +u.dep, rent = +u.rent || 0, kind = rent > 0 ? "월세" : "전세";
    var tamt = kind === "전세" ? dep : (dep + rent * 100 >= 5000 ? dep + rent * 100 : dep + rent * 70);
    var brk = Math.round(brkLease(tamt) * 10) / 10, st = stamp(dep), up = brk + st;
    return { id: "U" + i, user: true, cx: u.cx || "직접 입력", complex: u.cx || "직접 입력", dong: u.dong || "", kind: kind, dep: dep, rent: rent, ex: +u.ex || 0, type: "", size_tag: (+u.ex >= 83.5 && +u.ex <= 86) ? "84" : ((+u.ex >= 94 && +u.ex <= 103) ? "97" : (u.ex ? "etc" : "84")),
      need: dep + up + rent * 24, cash2: up + rent * 24, opp2: dep * M.opp_rate * 2, first: dep + up, upfront: up, brk: brk, stamp: st, rent24: rent * 24, score: null, grade: "—", room_ok: !!u.room_ok,
      walk: null, url: u.url || null, status: "직접 입력", fair: { title: "적정가", main: "[근거 부족]", verdict: "직접 입력 매물 · 다음 자동 갱신 때 실거래와 비교", color: "gray" }, b45: dep + up + rent * 24 <= 45000, b50: dep + up + rent * 24 <= 50000, plan: null, floor: u.dong || "" };
  }
  function list() { return ALL.concat(userList().map(fromUser)); }
  function inBand(x) {
    var d = x.dep; switch (S.band) { case "1억 이하": return d <= 10000; case "1~2억": return d > 10000 && d <= 20000; case "2~3억": return d > 20000 && d <= 30000; case "3~5억": return d > 30000 && d <= 50000; case "5억 초과": return d > 50000; default: return true; }
  }
  // 매물 보증금: 그 매물의 보증금 금액대. ~1억/~2억/~3억은 합집합, 3억 이상=보증금 3억 초과.
  // 내가 낼 보증금(fund): 매물 보증금이 5억 이하/초과(버튼 이름은 5억 이상, 두 버튼이 겹치지 않게 초과만).
  function depSelected() {
    var m = S.my; return !!(m && m.length && m.indexOf("all") < 0);
  }
  function inDep(x) {
    var m = S.my; if (!depSelected()) return true;
    var d = +x.dep || 0;
    if (m.indexOf("3+") >= 0) return d > 30000;
    return (m.indexOf("1") >= 0 && d <= 10000) || (m.indexOf("2") >= 0 && d > 10000 && d <= 20000) || (m.indexOf("3") >= 0 && d > 20000 && d <= 30000);
  }
  function depLabel() {
    var m = S.my; if (!m.length || m.indexOf("all") >= 0) return "전체"; if (m.indexOf("3+") >= 0) return "3억 이상";
    var mx = m.indexOf("3") >= 0 ? 3 : m.indexOf("2") >= 0 ? 2 : 1; return mx + "억 이하";
  }
  function inFund(x) {
    var d = +x.dep || 0;
    if (S.fund === "le50") return d <= 50000;
    if (S.fund === "gt50") return d > 50000;
    return true;
  }
  function fundLabel() { return S.fund === "le50" ? "5억 이하" : S.fund === "gt50" ? "5억 이상" : "전체"; }
  var SORTS = [["cash", "실제 현금지출 순"], ["opp", "기회비용 포함 순"], ["score", "종합 점수 순"], ["rent", "월세 낮은 순"], ["dep", "보증금 낮은 순"], ["first", "처음 필요한 돈 적은 순"], ["walk", "역 가까운 순"]];
  function key(x) {
    switch (S.sort) { case "opp": return x.cash2 + x.opp2; case "score": return x.score == null ? 1e9 : -x.score; case "rent": return x.rent * 1e6 + x.dep; case "dep": return x.dep * 1e3 + x.rent; case "first": return x.first; case "walk": return x.walk == null ? 1e9 : x.walk; default: return x.cash2; }
  }
  function filt(x) {
    if (S.kind !== "전체" && x.kind !== S.kind) return false;
    if (!inBand(x)) return false;
    if (x.status === "단기제외") return false;
    if (S.room === "3" && x.room_tab !== "3") return false;
    if (S.room === "4" && x.room_tab !== "4") return false;
    if (S.room === "ok" && !x.room_ok) return false;
    if (S.area === "84" && x.size_tag !== "84") return false;
    if (S.area === "84+97" && x.size_tag === "etc") return false;
    var rent = +x.rent || 0;
    // 전세(월세 0)는 월세 '전체'에만 포함. 이하는 월세 1~200만 원(200 포함), 초과는 월세 200만 원 초과.
    if (S.rentlim === "le200" && (x.kind !== "월세" || rent < 1 || rent > 200)) return false;
    if (S.rentlim === "gt200" && (x.kind !== "월세" || rent <= 200)) return false;
    if (!inDep(x)) return false;
    if (!inFund(x)) return false;
    return true;
  }
  function chip(label, on, attr) { return '<button type="button" class="chip' + (on ? " on" : "") + '" ' + attr + ">" + (on ? "✓ " : "") + esc(label) + "</button>"; }
  function fairBox(f, big) {
    if (!f) return "";
    var h = '<div class="fair ' + f.color + (big ? " big" : "") + '"><div class="ft">' + esc(f.title) + (f.badge ? ' <span class="fj">' + esc(f.badge) + "</span>" : "") + (f.n && !f.badge ? ' <span class="fn">· 실거래 ' + f.n + "건" + (f.latest ? " · 최근 " + md(f.latest) : "") + "</span>" : "") + "</div>";
    if (f.basis === "12개월") h += '<div class="fb">12개월 기준</div>';
    h += '<div class="fm">' + esc(f.main) + "</div>";
    if (f.sub) h += '<div class="fx fsub">' + esc(f.sub) + "</div>";
    if (f.ask) h += '<div class="fa">' + esc(f.ask) + "</div>";
    if (f.verdict) h += '<div class="fv"><span>' + esc(f.verdict) + "</span></div>";
    if (f.mach) h += '<div class="fx">같은 타입' + (f.mach.label ? "(" + esc(f.mach.label) + ")" : "") + " 직접 환산 " + esc(f.mach.main) + (f.mach.n ? " (" + f.mach.n + "건" + (f.mach.latest ? " · 최근 " + md(f.mach.latest) : "") + ")" : "") + "</div>";
    if (f.refs && f.refs.length && !f.conv) h += '<div class="fx">참고 거래(12개월, 같은 단지·면적): ' + esc(f.refs.join(" · ")) + "</div>";
    if (big && f.basis_note) h += '<div class="fx">' + esc(f.basis_note) + "</div>";
    if (big && f.note) h += '<div class="fx">' + esc(f.note) + "</div>";
    return h + "</div>";
  }
  // 월세 보증금 환산 설명(상세). 기준 보증금·식·전환율·출처·거래 목록·[판단] 범위·HUG 상한.
  function mm(v) { return Math.round(v); }
  function convDeal(u) {
    var t = md(u.d) + " " + u.fl + "층 " + eokS(u.dep) + "/" + u.rent + "만 → " + (Math.round(u.cv * 10) / 10) + "만";
    if (u.uncertain) t += " (환산 불확실 · 원값 " + u.rent + "만과 20% 이상 차이)";
    if (u.reason) t += " — " + u.reason;
    return t;
  }
  function convDetail(f) {
    var c = f.conv; if (!c) return "";
    var base = eokS(c.base), pct = (c.rate * 100).toFixed(2).replace(/0$/, "");
    var h = '<div class="cv"><h4>보증금 ' + base + " 기준으로 환산한 이유</h4>";
    h += '<div class="dl">보증금이 높으면 월세가 낮아지고 낮으면 높아집니다. 이 카드는 다른 거래의 월세를 보증금 ' + base + "에 맞춰 다시 계산했습니다. 보증금이 1억 다르면 월세는 약 " + mm(c.per_eok) + "만 원 차이로 계산합니다(연 " + pct + "%). 거래가 적으면 참고용입니다.</div>";
    h += '<div class="src">식: 환산 월세 = 월세 + (거래 보증금 − ' + base + ") × 연 " + pct + "% ÷ 12 (만원). 기준 보증금 " + base + "은 이 매물의 호가 보증금입니다.</div>";
    h += '<div class="src">전환율 연 ' + pct + "% · 출처 " + esc(c.src) + " · 민감도 " + (c.rate_lo * 100).toFixed(1) + "~" + (c.rate_hi * 100).toFixed(1) + "%" + (c.range_sens ? ": 환산 범위 " + mm(c.range_sens[0]) + "~" + mm(c.range_sens[1]) + "만" : "") + "</div>";
    h += '<div class="src">사용 거래: 같은 면적(전용 ' + c.area.toFixed(2) + "㎡, 소수 둘째 자리 절사 기준) · 신규 · 계약기간 12개월 이상 · 중복 제외 · 보증금 차 ±1.5억 이내만 범위에 씁니다" + (f.basis ? " · 기준 기간 " + esc(f.basis === "근거 부족" ? "12개월(근거 부족)" : f.basis) : "") + "</div>";
    if (c.used && c.used.length) h += '<div class="dl"><b>환산에 쓴 거래 ' + c.used.length + "건</b> " + esc(c.used.map(convDeal).join(" · ")) + "</div>";
    else h += '<div class="dl"><b>환산에 쓴 거래</b> 없음 [근거 부족]</div>';
    if (c.used && c.used.length && c.used.length < 3) h += '<div class="src">환산 거래가 3건 미만이라 범위 대신 개별 값만 보입니다 · 참고만</div>';
    if (c.ref && c.ref.length) h += '<div class="dl"><b>참고 줄(보증금 차 1.5~3억, 범위에는 안 씀)</b> ' + esc(c.ref.map(convDeal).join(" · ")) + "</div>";
    if (c.excl && c.excl.length) h += '<details class="scoreguide"><summary>제외한 같은 면적 거래 ' + c.excl.length + "건</summary><div class=\"src\">" + esc(c.excl.map(convDeal).join(" · ")) + "</div></details>";
    var jr = f.jeonse_ref;
    if (jr) {
      if (jr.lo != null) h += '<div class="dl"><b>전세 환산(참고)</b> 같은 면적 6개월 신규 전세 ' + jr.n + "건 중앙 " + eokS(jr.med) + " → 월 " + mm(jr.lo) + "~" + mm(jr.hi) + "만 (전환율 4.5~5.5%, 5.11%에서 " + mm(jr.mid) + "만). 헤드라인에는 쓰지 않았습니다.</div>";
      else h += '<div class="src">전세 환산(참고): 같은 면적 6개월 신규 전세 ' + jr.n + "건(3건 이상일 때만 표시)</div>";
    }
    var j = f.judge;
    if (j) {
      h += '<h4>[판단] 범위와 보증금별 비교</h4>';
      var same = j.base === c.base, mtxt = esc(f.mach ? f.mach.main : "") + (f.mach && f.mach.n ? "(" + f.mach.n + "건)" : "");
      if (same) h += '<div class="dl">위 헤드라인 ' + base + " 기준 " + j.base_range[0] + "~" + j.base_range[1] + "만은 기계 계산이 아니라 [판단]입니다. 같은 타입(" + esc(j.label) + ") 직접 환산만으로는 " + mtxt + "입니다. " + esc(j.note || "") + "</div>";
      else {
        // 기준 보증금(j.base)과 이 매물 보증금(c.base)이 다른 카드: 어느 숫자가 어느 보증금 기준인지 분리해 적는다.
        var jbase = eokS(j.base), jr2 = f.jeonse_ref;
        h += '<div class="dl">기준 보증금(' + jbase + ") 범위 " + j.base_range[0] + "~" + j.base_range[1] + "만을 이 매물 보증금(" + base + ")에 맞춰 환산한 값이 위 헤드라인 " + esc(f.main) + "입니다. 이 범위는 기계 계산이 아니라 [판단]입니다. 이 매물 보증금(" + base + ") 기준으로 같은 타입(" + esc(j.label) + ") 직접 환산만으로는 " + mtxt + "입니다. ";
        h += "[판단] 근거는 기준 보증금(" + jbase + ") 기준입니다: " + esc(j.note || "");
        if (jr2 && jr2.lo != null) h += " 이 매물 보증금(" + base + ") 기준 전세 환산은 월 " + mm(jr2.lo) + "~" + mm(jr2.hi) + "만입니다(위 '전세 환산(참고)' 줄).";
        h += "</div>";
      }
      h += '<div class="src">출처 ' + esc(j.src) + " · " + esc(j.verify || "") + "</div>";
      h += '<table class="cvt"><tr><td><b>보증금</b></td><td><b>[판단] 월세</b></td><td><b>HUG 월세 상한</b></td></tr>';
      j.tiers.forEach(function (t) { h += "<tr><td>" + eokS(t.dep) + (t.dep === c.base ? " (이 매물)" : "") + "</td><td>약 " + t.lo + "~" + t.hi + "만</td><td>" + t.hug + "만</td></tr>"; });
      h += "</table>";
      h += '<div class="src">HUG 월세 상한 = (7억 − 보증금) × 6.5% ÷ 12 · ' + esc(j.hug_src) + ".";
      if (j.base_range[0] + j.shift > j.hug_this) h += " 이 [판단] 범위는 이 매물 보증금의 HUG 월세 상한(약 " + mm(j.hug_this) + "만)보다 높습니다. 보증 가능 여부는 별도 확인이 필요합니다.";
      h += "</div>";
    }
    if (f.judge_na) h += '<div class="src">' + esc(f.judge_na) + "</div>";
    return h + "</div>";
  }
  function tags(x) {
    var t = [];
    if (x.user) t.push(["직접 입력", "g"]);
    if (x.is_new) t.push(["새 매물 " + md(x.first_seen), "b"]);
    if (x.status === "게시 종료 추정") t.push(["게시 종료 추정 " + md(x.ended_at || x.last_seen), "r"]);
    if (x.stale) t.push(["수집 실패 · 이전 자료", "o"]);
    if (x.room_tab === "4") t.push([(x.rooms_label && x.rooms_label.indexOf("알파") >= 0) ? "방3+알파룸" : "방 4개", "gr"]);
    else if (x.room_tab === "3") t.push(["방 3개", "g"]);
    else if (!x.user) t.push(["방 수 미확인", "g"]);
    if (x.size_tag === "97") t.push(["97㎡ 참고", "b"]); else if (x.size_tag === "etc" && !x.user) t.push(["84㎡ 외 " + x.ex + "㎡", "g"]);
    if (x.room_conflict) t.push(["방 수 확인 필요", "o"]);
    if (x.cap_note) t.push(["필요액 상한 5억 초과 +" + Math.round((x.need - 50000) * 10) / 10 + "만", "r"]);
    if (x.guar) { var A = x.guar.A || {}; t.push([(A.hug ? "HUG 가능" : "HUG 불가") + " · " + (A.sgi ? "SGI 가능" : "SGI 불가"), A.hug || A.sgi ? "g" : "r"]); }
    if (!x.user && !x.mgmt) t.push(["관리비 [미확인] · 2년 금액에 미포함", "g"]);
    if (!x.user && (!x.loan || /미확인/.test(x.loan))) t.push(["융자 [미확인] · 등기부 확인 필요", "g"]);
    if (x.household > 1) t.push(["같은 집 " + x.household + "곳 등록", "g"]);
    return t.map(function (a) { return '<span class="tag ' + a[1] + '">' + esc(a[0]) + "</span>"; }).join("");
  }
  var ITEM = { price: "가격(실거래 대비)", walk: "역 도보", sch: "학군", hosp: "병원", conv: "편의(학원·도서관·공원)", park: "주차", agefl: "연식·층", guar: "보증 안전" };
  function detail(x) {
    var h = '<div class="det">';
    h += fairBox(x.fair, true);
    var f = x.fair || {};
    h += convDetail(f);
    if (f.deals_w && f.deals_w.length) h += '<div class="dl"><b>' + (f.conv ? '같은 면적대 월세 실거래(타입 섞임, 환산 전 원값·참고, 전용 ' : '최근 월세 실거래(신규, 전용 ') + f.band[0] + "~" + f.band[1] + "㎡)</b> " + esc(f.deals_w.join(" · ")) + "</div>";
    if (f.deals_j && f.deals_j.length) h += '<div class="dl"><b>최근 전세 실거래(신규)</b> ' + esc(f.deals_j.join(" · ")) + "</div>";
    if (f.sale_line) h += '<div class="dl"><b>매매</b> ' + esc(f.sale_line) + (f.deals_s && f.deals_s.length ? " — " + esc(f.deals_s.slice(0, 5).join(" · ")) : "") + "</div>";
    if (!((f.deals_w && f.deals_w.length) || (f.deals_j && f.deals_j.length) || f.sale_line)) h += '<div class="dl"><b>실거래</b> [근거 부족]</div>';
    if (f.window) h += '<div class="src">국토부 실거래가 공개시스템 · ' + esc(f.basis || "") + ' · 계약일 ' + f.window[0] + " ~ " + f.window[1] + " · 갱신 신고분 제외</div>";
    h += "<h4>2년 비용</h4><table>";
    h += "<tr><td>24개월 월세</td><td>" + won(x.rent24 || 0) + "</td></tr>";
    if (x.mgmt) {
      h += "<tr><td>관리비(네이버 표기, 월)</td><td>" + won(x.mgmt / 10000) + "</td></tr>";
      h += "<tr><td>관리비 24개월</td><td>" + won(x.mgmt / 10000 * 24) + ' <div class="src">2년 현금지출 합계에는 포함하지 않음</div></td></tr>';
      h += "<tr><td>월 고정비(월세+관리비)</td><td>" + won((x.rent || 0) + x.mgmt / 10000) + "</td></tr>";
    } else {
      h += '<tr><td>관리비</td><td>[미확인] · 2년 현금지출 합계에 미포함</td></tr>';
    }
    h += "<tr><td>중개보수</td><td>" + won(x.brk || 0) + "</td></tr>";
    if (x.guar_fee != null) h += "<tr><td>보증보험료</td><td>" + won(x.guar_fee) + '<div class="src">' + esc(x.guar_fee_src || "") + "</div></td></tr>";
    else h += "<tr><td>보증보험료</td><td>[미확인]</td></tr>";
    h += "<tr><td>인지세</td><td>" + won(x.stamp || 0) + "</td></tr><tr class='sum'><td>2년 실제 현금지출</td><td>" + won(x.cash2) + "</td></tr>";
    h += "<tr><td>기회비용(보증금×" + (M.opp_rate * 100).toFixed(2) + "%×2년)</td><td>" + won(x.opp2) + "</td></tr>";
    h += "<tr><td>기회비용 포함 2년 합계</td><td>" + won((x.cash2 || 0) + (x.opp2 || 0)) + "</td></tr>";
    h += "<tr><td>처음 필요한 돈(보증금+수수료)</td><td>" + won(x.first) + "</td></tr>";
    h += "<tr><td>2년 필요한 돈(예산 비교)</td><td>" + won(x.need) + "</td></tr>";
    if (x.cap_note) h += "<tr><td>필요액 상한</td><td><b style=\"color:#c62828\">상한 5억 초과</b> · " + esc(x.cap_note) + "</td></tr>";
    if (x.movein) h += "<tr><td>입주</td><td>" + esc(x.movein) + " [매물 표기]</td></tr>";
    h += "</table>";
    if (x.items) {
      var ev = x.evidence || {};
      var gmap = x.item_grades || {};
      h += "<h4>종합 점수 " + (x.score != null ? x.score + "점 " + (x.grade || "") : "") + " · 항목별 점수와 이유</h4>";
      if (ev.total) {
        var line = "근거 확인 " + (ev.confirmed != null ? ev.confirmed : ev.have) + "/" + ev.total;
        if (ev.estimated) line += " · 추정 " + ev.estimated;
        if (ev.unknown) line += " · 미확인 " + ev.unknown;
        line += " (충족률 " + ev.pct + "%)";
        h += '<div class="dl">' + line + (x.grade_cap ? " · " + esc(x.grade_cap) : "") + "</div>";
      }
      h += "<table>";
      Object.keys(ITEM).forEach(function (k) {
        if (x.items[k] == null && !(k in x.items)) return;
        var evk = gmap[k] || (x.item_missing && x.item_missing.indexOf(k) >= 0 ? "미확인" : "");
        var cell = (x.items[k] == null ? "20점" : x.items[k] + "점");
        if (evk) cell += " · [" + evk + "]";
        var note = (x.item_notes && x.item_notes[k]) || "";
        if (note) cell += '<div class="src">' + esc(note) + "</div>";
        h += "<tr><td>" + ITEM[k] + "</td><td>" + cell + "</td></tr>";
      });
      h += "</table>";
      if (x.gap != null) h += '<div class="src">가격 비교: 전세 환산 대비 신규 전세 중앙 ' + eokS(x.fair_med) + "(n=" + x.fair_n + ") → " + (x.gap > 0 ? "▲" : "▼") + Math.abs(x.gap) + "% · 기본식 80−3×괴리%(확인이면 그대로, 추정이면 위 표의 감쇠 점수를 씁니다)</div>";
      h += '<details class="scoreguide"><summary>점수 기준</summary><div class="src">';
      h += "종합 점수는 아래 8가지를 정해진 비중으로 더한 값입니다. 가격 25, 동탄역 도보 15, 학군 15, 병원 7, 편의(학원·도서관·공원) 8, 주차 7, 보증 안전 15, 연식·층 8입니다. 합이 100입니다.";
      h += "<br>각 항목은 0~100점입니다. 80점 이상 A, 65점 이상 B, 50점 이상 C, 그 미만 D입니다.";
      h += "<br>근거는 세 가지입니다. <b>확인</b>은 공식·원자료를 직접 확인한 값으로, 계산 점수를 그대로 넣습니다. <b>추정</b>은 추정·재사용·2차 재인용으로, (계산점 + 하한 20점) ÷ 2를 넣습니다. 예를 들어 계산이 80점이면 추정은 50점입니다. <b>미확인</b>은 하한 20점을 넣습니다. 어느 경우든 빠진 항목을 빼고 다시 나누지 않습니다.";
      h += "<br>근거 충족률은 확인 항목만 1로 세고, 추정은 0.5로 셉니다. 미확인은 0입니다. 이 충족률이 50%(4/8)보다 낮으면, 점수가 높아도 등급은 C를 넘지 않습니다. 전세보증 가입이 어려우면 등급은 D입니다.";
      h += "<br>가격은 국토부 실거래(같은 단지, 같은 전용면적, 최근 6개월 신규 전세)와 비교합니다. 3건이 안 되면 12개월로 넓힙니다. 이 범위는 확인입니다. 그래도 부족해 인접 단지 실거래를 보태면 추정입니다.";
      h += "</div></details>";
    }
    h += "<!-- 보증보험·등기 -->";
    h += "<h4>보증보험·위험진단</h4>";
    if (x.guar && x.guar.A) {
      var A = x.guar.A, B = x.guar.B;
      h += "<table>";
      h += "<tr><td>HUG 가입 가능성</td><td>" + (A.hug ? "가능" : "불가") + (A.ratio != null ? " · 부채비율 " + A.ratio + "%" : "") + "</td></tr>";
      h += "<tr><td>SGI 가입 가능성</td><td>" + (A.sgi ? "가능" : "불가") + "</td></tr>";
      if (x.guar.gp != null) h += "<tr><td>보증 점수 기준가</td><td>" + eokS(x.guar.gp) + (x.guar.gp_src ? " · " + esc(x.guar.gp_src) : "") + "</td></tr>";
      if (B) h += "<tr><td>선순위 36% 가정</td><td>HUG " + (B.hug ? "가능" : "불가") + " · SGI " + (B.sgi ? "가능" : "불가") + (B.ratio != null ? " · 부채비율 " + B.ratio + "%" : "") + "</td></tr>";
      h += "</table>";
    } else {
      h += '<div class="dl">보증 판정 [미확인]</div>';
    }
    h += "<table><tr><td>융자·선순위</td><td>" + esc(x.loan || "[미확인]") + "</td></tr>";
    h += "<tr><td>권리관계(등기부)</td><td>확인 부족 · 압류·가압류·신탁·경매가 있으면 즉시 위험으로 바뀝니다. 갑구 권리침해가 확인되면 등급 D 고정</td></tr></table>";
    h += '<div class="src">\'안전해요\'는 보증 가입이나 보증금 회수를 보장하지 않습니다. 계약 전 등기부등본과 보증기관 심사로 다시 확인하실 부분입니다.</div>';
    h += "<h4>매물 정보</h4><table>";
    h += "<tr><td>면적</td><td>" + (x.ex ? "전용 " + x.ex.toFixed(2) + "㎡" : "[미확인]") + (x.supply ? " · 공급 " + (+x.supply).toFixed(2) + "㎡" : "") + (x.type ? " · " + esc(x.type) + "타입" : "") + "</td></tr>";
    h += "<tr><td>층</td><td>" + esc(x.floor || "[미확인]") + "</td></tr>";
    h += "<tr><td>방 · 욕실</td><td>" + esc(x.rooms_label || ((x.rooms != null ? "방 " + x.rooms + "개" : "방 수 [미확인]") + (x.baths != null ? " · 욕실 " + x.baths + "개" : ""))) + (x.baths != null && x.rooms_label && x.rooms_label.indexOf("욕실") < 0 ? " · 욕실 " + x.baths + "개" : "") + "</td></tr>";
    h += "<tr><td>동탄역 도보</td><td>" + (x.walk != null ? x.walk + "분" : "[미확인]") + "</td></tr>";
    if (x.broker) h += "<tr><td>중개사</td><td>" + esc(x.broker) + "</td></tr>";
    if (x.confirm) h += "<tr><td>네이버 확인일</td><td>" + esc(x.confirm) + "</td></tr>";
    if (x.note) h += "<tr><td>메모</td><td>" + esc(x.note) + "</td></tr>";
    h += "</table>";
    if (x.price_history) h += "<div class='dl'>가격 변동: " + esc(x.price_history.map(function (p) { return p.at + " " + p.before.join("/") + "→" + p.after.join("/"); }).join(" · ")) + "</div>";
    h += "<h4>평면도</h4>";
    if (x.plan) {
      h += '<img class="planbig" src="' + esc(x.plan) + '" alt="평면도" loading="lazy">';
      h += '<div class="src">출처: ' + esc(x.plan_src || "단지 평면도") + "</div>";
    } else {
      h += '<div class="noplan" style="width:100%;height:120px">평면도 [미확인]</div>';
    }
    if (x.user) h += '<button type="button" class="lnk" data-del="' + x.id + '">이 직접 입력 매물 지우기</button>';
    return h + "</div>";
  }
  function card(x, rank, over) {
    var h = '<div class="card' + (over ? " over" : "") + (x.status === "게시 종료 추정" ? " ended" : "") + '" data-id="' + x.id + '">';
    h += '<div class="left">' + (x.plan ? '<img class="plan" src="' + esc(x.plan) + '" alt="평면도" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement(\'div\'),{className:\'noplan\',textContent:\'평면도 없음\'}))"><div class="psrc">출처: ' + esc(x.plan_src || "") + "</div>" : '<div class="noplan">평면도 [미확인]</div>');
    h += '<div class="grade g' + esc(x.grade) + '">' + esc(x.grade || "—") + '</div><div class="sc">' + (x.score != null ? x.score + "점" : "점수 없음") + "</div>";
    if (x.evidence) {
      var ev = x.evidence;
      var el = "확인 " + (ev.confirmed != null ? ev.confirmed : ev.have) + "/" + (ev.total || 8);
      if (ev.estimated) el += " · 추정 " + ev.estimated;
      if (ev.unknown) el += " · 미확인 " + ev.unknown;
      h += '<div class="psrc">' + el + "</div>";
    }
    h += "</div>";
    h += '<div class="right"><div class="ttl">' + (rank ? rank + "위 · " : "") + esc(x.complex.replace(/^동탄역/, "")) + " " + esc(x.dong || "") + "</div>";
    h += '<div class="sub">' + (x.ex ? "전용 " + x.ex.toFixed(2) + "㎡" : "") + (x.type ? " · " + esc(x.type) : "") + (x.floor ? " · " + esc(String(x.floor).replace(/^\S+동\s*/, "")) : "") + "</div>";
    h += '<div class="sub">' + (x.kind === "전세" ? "전세 " + eok(x.dep) : "보증금 " + eok(x.dep) + " / 월 " + x.rent + "만") + "</div>";
    h += '<div class="big">' + won(S.sort === "opp" ? x.cash2 + x.opp2 : x.cash2) + "</div>";
    h += fairBox(x.fair, false);
    h += '<div class="cap">2년 실제 현금지출' + (S.sort === "opp" ? "+기회비용" : "") + " · 기회비용 포함 시 " + won(x.cash2 + x.opp2) + " · 처음 필요한 돈 " + eokS(Math.round(x.first)) + (x.walk != null ? " · 역 도보 " + x.walk + "분" : "") + "</div>";
    h += '<div class="tags">' + tags(x) + "</div>";
    h += '<div class="btns">' + (x.url ? '<a class="nb" href="' + esc(x.url) + '" target="_blank" rel="noopener">네이버에서 보기</a>' : "") + (x.cxurl ? '<a class="nb" href="' + esc(x.cxurl) + '" target="_blank" rel="noopener">단지 보기</a>' : "") + "</div>";
    h += '<div class="seen">' + esc(x.link_ended && x.status !== "게시 종료 추정" ? "네이버에서 종료된 매물 (" + md(x.link_ended) + " 확인)" + (x.confirm ? " · 마지막 네이버 확인일 " + md(x.confirm) : "") + " · 같은 집은 단지 보기에서 확인" : x.status === "게시 중" ? "게시 중 확인 " + md(x.last_seen) + (x.confirm ? " · 네이버 확인일 " + md(x.confirm) : "") : (x.seen_note || x.status)) + "</div>";
    h += '<button type="button" class="more" data-open="' + x.id + '">상세 ›</button>';
    return h + "</div></div>";
  }
  function hm(t) { var m = /(\d{2}):(\d{2})/.exec(t || ""); return m ? m[1] + ":" + m[2] : ""; }
  function molitLine() {
    var u = M.molit_used; if (!u) return "실거래: 국토부 실거래가 공개시스템 CSV";
    var s = "실거래: 국토부 실거래가 공개시스템 CSV — 매매 " + hm(u.sale.saved_at) + " · 전월세 " + hm(u.rent.saved_at) + " KST(" + (u.rent.saved_at || "").slice(0, 10) + ")에 내려받은 성공본 사용";
    if (u.rent.search) s += " · 원본 검색 기간 " + u.rent.search.join("~");
    s += " · 계산 창 6개월 " + M.molit_window.join("~") + (M.molit_window12 ? "(부족하면 12개월 " + M.molit_window12.join("~") + ")" : "");
    if (!u.last_try_ok) s += " · 마지막 내려받기 시도 " + hm(u.last_try) + " 실패 → 직전 성공본(" + hm(u.sale.saved_at) + "·" + hm(u.rent.saved_at) + ") 사용";
    return s;
  }
  var listY = 0;
  function detailId() {
    var m = (location.hash || "").match(/^#d=(.+)$/);
    return m ? decodeURIComponent(m[1]) : "";
  }
  function findListing(id) {
    if (!id) return null;
    var L = list();
    for (var i = 0; i < L.length; i++) if (String(L[i].id) === String(id)) return L[i];
    return null;
  }
  function openDetail(id) {
    if (!id || detailId() === id) return;
    listY = window.pageYOffset || document.documentElement.scrollTop || 0;
    history.pushState({ d: id }, "", "#d=" + encodeURIComponent(id));
    render();
  }
  function closeDetail() {
    if (!detailId()) return;
    history.pushState({}, "", (location.pathname || "/") + (location.search || ""));
    render();
    window.scrollTo(0, listY || 0);
  }
  function renderDetail(x) {
    var h = '<div class="wrap dpage"><div class="dbar"><button type="button" class="dback" data-back="1">← 목록으로</button></div>';
    h += "<h1>" + esc((x.complex || "").replace(/^동탄역/, "")) + " " + esc(x.dong || "") + "</h1>";
    h += '<div class="lead">' + (x.kind === "전세" ? "전세 " + eok(x.dep) : "보증금 " + eok(x.dep) + " / 월 " + (x.rent || 0) + "만") + (x.ex ? " · 전용 " + x.ex.toFixed(2) + "㎡" : "") + (x.score != null ? " · 종합 " + x.score + "점 " + esc(x.grade || "") : "") + "</div>";
    h += detail(x);
    h += "</div>";
    return h;
  }
  function render() {
    var openId = detailId(), openX = findListing(openId);
    if (openId) {
      document.getElementById("root").innerHTML = openX ? renderDetail(openX) : '<div class="wrap dpage"><div class="dbar"><button type="button" class="dback" data-back="1">← 목록으로</button></div><p>이 매물을 찾을 수 없습니다.</p></div>';
      window.scrollTo(0, 0);
      return;
    }
    var L = list().filter(filt), live = L.filter(function (x) { return x.status === "게시 중" || x.status === "직접 입력"; }), ended = L.filter(function (x) { return x.status === "게시 종료 추정"; });
    live.sort(function (a, b) { return key(a) - key(b); });
    var sortName = SORTS.filter(function (s) { return s[0] === S.sort; })[0][1];
    var top = live[0];
    var bits = [];
    if (depSelected()) bits.push("매물 보증금 " + depLabel());
    if (S.fund !== "전체") bits.push("내가 낼 보증금 " + fundLabel());
    var leadBit = bits.length ? bits.join(", ") + " 기준으로, " : "";
    var ncx = 0, seenCx = {}; list().forEach(function (x) { if (x.cx && !seenCx[x.cx]) { seenCx[x.cx] = 1; ncx++; } });
    var h = '<div class="wrap"><h1>부동산 매물 분석기</h1><div class="lead">동탄역 ' + ncx + "개 단지 전·월세 " + list().length + "건 · 대출 없이, " + esc(leadBit) + esc(sortName.replace(" 순", "")) + " 순</div>";
    h += '<div class="concl"><b>결론</b>' + (leadBit ? " " + esc(bits.join(" · ")) : "") + (top ? " · 1위 " + esc(top.complex.replace(/^동탄역/, "")) + " " + esc(top.dong || "") + " · 2년 " + eokS(Math.round(top.cash2)) + "원" : " · 조건 안 매물 없음") + "</div>";
    h += '<div class="tabs"><span class="tab on">전·월세</span><a class="tab" href="legacy/index.html#buy" data-go="legacy/index.html#buy">매매</a><a class="tab" href="legacy/index.html#sell" data-go="legacy/index.html#sell">매도</a></div><hr>';
    h += '<details class="add"><summary>매물 추가 (직접 입력)</summary><div class="form">' +
      '<label>단지 <input id="u_cx" placeholder="예: 동탄역롯데캐슬"></label><label>동·층 <input id="u_dong" placeholder="104동 12층"></label>' +
      '<label>보증금(만원) <input id="u_dep" inputmode="numeric" placeholder="30000"></label><label>월세(만원, 전세는 0) <input id="u_rent" inputmode="numeric" placeholder="130"></label>' +
      '<label>전용㎡ <input id="u_ex" inputmode="decimal" placeholder="84.99"></label><label>네이버 링크 <input id="u_url" placeholder="https://fin.land.naver.com/articles/..."></label>' +
      '<label class="ck"><input id="u_room" type="checkbox"> 방4 또는 방3+알파룸</label><button id="u_add" class="chip on">추가</button>' +
      '<div class="src">중개보수·인지세만 계산합니다. 보증료·적정가·점수는 [미확인]으로 둡니다. 이 기기에만 저장됩니다.</div></div></details>';
    h += '<div class="row">' + ["전체", "전세", "월세"].map(function (k) { return chip(k, S.kind === k, 'data-kind="' + k + '"'); }).join("") + "</div>";
    h += '<div class="row">' + ["전체", "1억 이하", "1~2억", "2~3억", "3~5억", "5억 초과"].map(function (k) { return chip(k, S.band === k, 'data-band="' + k + '"'); }).join("") + "</div>";
    h += '<div class="row">' + SORTS.map(function (s) { return chip(s[1], S.sort === s[0], 'data-sort="' + s[0] + '"'); }).join("") + "</div>";
    h += '<div class="row my"><b>매물 보증금</b>' + [["all", "전체"], ["1", "~1억"], ["2", "~2억"], ["3", "~3억"], ["3+", "3억 이상"]].map(function (s) { var on = s[0] === "all" ? (!S.my.length || S.my.indexOf("all") >= 0) : S.my.indexOf(s[0]) >= 0; return chip(s[1], on, 'data-my="' + s[0] + '"'); }).join("") + "</div>";
    h += '<div class="hint">매물의 보증금 금액대로 나눕니다.</div>';
    h += '<div class="row fund"><b>내가 낼 보증금</b>' + chip("전체", S.fund === "전체", 'data-fund="전체"') + chip("5억 이하", S.fund === "le50", 'data-fund="le50"') + chip("5억 이상", S.fund === "gt50", 'data-fund="gt50"') + "</div>";
    h += '<div class="hint">내가 보증금으로 낼 수 있는 돈 5억 기준으로 나눕니다.</div>';
    h += '<div class="row"><b>방</b>' + chip("전체", S.room === "전체", 'data-room="전체"') + chip("방 3개", S.room === "3", 'data-room="3"') + chip("방 4개", S.room === "4", 'data-room="4"') + "</div>";
    h += '<div class="row"><b>면적</b>' + chip("84㎡ 기준", S.area === "84", 'data-area="84"') + chip("84㎡ + 97㎡ 참고", S.area === "84+97", 'data-area="84+97"') + chip("모든 면적", S.area === "all", 'data-area="all"') + "</div>";
    h += '<div class="row"><b>월세</b>' + chip("전체", S.rentlim === "전체", 'data-rentlim="전체"') + chip("200만 원 이하", S.rentlim === "le200", 'data-rentlim="le200"') + chip("200만 원 초과", S.rentlim === "gt200", 'data-rentlim="gt200"') + "</div>";
    h += '<div class="cnt">' + live.length + "건" + (ended.length ? " · 게시 종료 추정 " + ended.length + "건" : "") + "</div>";
    live.forEach(function (x, i) { h += card(x, i + 1, 0); });
    if (ended.length) { h += '<h3 class="grp">게시 종료 추정 (' + ended.length + "건, 14일 뒤 목록에서 빠짐)</h3>"; ended.forEach(function (x) { h += card(x, 0, 0); }); }
    var nv = (M.naver || []).map(function (n) { return n.cx + (n.ok ? " " + n.n + "건" : " 실패") ; }).join(" · ");
    h += '<div class="foot"><div class="upd">마지막 갱신 ' + esc(M.listings_updated || M.built_at) + "</div>" +
      "<div>매물: " + esc(M.listings_source || "네이버 부동산 자동 수집") + (nv ? " · 이번 수집 " + esc(nv) : "") + "</div>" +
      "<div>" + esc(molitLine()) + "</div>" +
      "<div>적정가: " + esc(M.fair_rule) + "</div>" + (M.room_filter ? "<div>방 필터: " + esc(M.room_filter) + "</div>" : "") + (M.short_term_rule ? "<div>단기 제외: " + esc(M.short_term_rule) + "</div>" : "") + "<div>점수: " + esc(M.score_rule) + "</div><div>화면 생성 " + esc(M.built_at) + " · " + esc(M.mode) + "</div></div></div>";
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    document.getElementById("root").innerHTML = h;
    window.scrollTo(0, y);
  }
  var lastNav = 0;
  function onceNav() { var n = Date.now(); if (n - lastNav < 400) return false; lastNav = n; return true; }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-kind],[data-band],[data-sort],[data-my],[data-fund],[data-room],[data-area],[data-rentlim],[data-open],[data-del],[data-back],[data-go],#u_add"); if (!t) return;
    if (t.dataset.go) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!onceNav()) return;
      location.assign(t.dataset.go);
      return;
    }
    if (t.dataset.back) { e.preventDefault(); if (!onceNav()) return; closeDetail(); return; }
    if (t.dataset.kind) S.kind = t.dataset.kind;
    else if (t.dataset.band) S.band = t.dataset.band;
    else if (t.dataset.sort) S.sort = t.dataset.sort;
    else if (t.dataset.room) S.room = t.dataset.room;
    else if (t.dataset.area) S.area = t.dataset.area;
    else if (t.dataset.rentlim) S.rentlim = (S.rentlim === t.dataset.rentlim && t.dataset.rentlim !== "전체") ? "전체" : t.dataset.rentlim;
    else if (t.dataset.fund) S.fund = (S.fund === t.dataset.fund && t.dataset.fund !== "전체") ? "전체" : t.dataset.fund;
    else if (t.dataset.my) {
      var v = t.dataset.my;
      if (v === "all") S.my = ["all"];
      else if (v === "3+") S.my = S.my.indexOf(v) >= 0 ? ["all"] : [v];
      else { var m = S.my.filter(function (k) { return k === "1" || k === "2" || k === "3"; }); var i = m.indexOf(v); if (i >= 0) m.splice(i, 1); else m.push(v); S.my = m.length ? m : ["all"]; }
    } else if (t.dataset.open) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!onceNav()) return;
      openDetail(t.dataset.open);
      return;
    }
    else if (t.dataset.del) { var u = userList(); u.splice(+t.dataset.del.slice(1), 1); localStorage.setItem(LS, JSON.stringify(u)); }
    else if (t.id === "u_add") {
      var dep = +document.getElementById("u_dep").value; if (!dep) { alert("보증금을 만원 단위로 넣어 주세요."); return; }
      var u2 = userList(); u2.push({ cx: document.getElementById("u_cx").value, dong: document.getElementById("u_dong").value, dep: dep, rent: +document.getElementById("u_rent").value || 0, ex: +document.getElementById("u_ex").value || 0, url: document.getElementById("u_url").value, room_ok: document.getElementById("u_room").checked });
      localStorage.setItem(LS, JSON.stringify(u2));
    }
    saveUI(); render();
  });
  window.addEventListener("popstate", function () { render(); if (!detailId()) window.scrollTo(0, listY || 0); });
  render();
})();
