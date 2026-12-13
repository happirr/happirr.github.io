/* 자료 본문 비밀번호 게이트 (공통)
   사용법: 자료 페이지에 아래 구조를 넣고 이 스크립트를 불러오면 됩니다.
     <section id="material-gate"> ... <form id="material-gate-form">
       <input id="material-gate-password" type="password">
       <p id="material-gate-error" hidden></p>
       <button type="submit">자료 열기</button>
     </form></section>
     <div id="material-content" hidden> 본문 </div>
     <script src="../../assets/material-gate.js"></script>
   비밀번호는 평문으로 저장하지 않고 SHA-256 해시로만 비교합니다.
   한 번 맞히면 같은 브라우저 세션 동안은 다시 묻지 않습니다.
   DM 링크(?via=dm-토큰)로 들어오면 비밀번호 없이 바로 열립니다.
   토큰도 평문이 아닌 해시로만 비교합니다. */
(function () {
  var HASH = "c03aaa49af4444aa95b0059aba0dee411594b6573e8d1c1cb9f51dd0b20e9d17";
  var DM_TOKEN_HASH = "7d9b7afcaeb768f444cdfbdb84246f3efc91b841050768c19a7fd3c403e08976";
  var KEY = "happirr-material-unlocked";

  var gate = document.getElementById("material-gate");
  var content = document.getElementById("material-content");
  if (!gate || !content) return;

  function unlock() {
    gate.hidden = true;
    content.hidden = false;
    try { sessionStorage.setItem(KEY, HASH); } catch (e) {}
  }

  function sha256Hex(text) {
    return crypto.subtle
      .digest("SHA-256", new TextEncoder().encode(text))
      .then(function (buf) {
        return Array.prototype.map
          .call(new Uint8Array(buf), function (b) {
            return b.toString(16).padStart(2, "0");
          })
          .join("");
      });
  }

  /* DM 링크 토큰이 있으면 비밀번호 없이 바로 열기 */
  var via = new URLSearchParams(window.location.search).get("via");
  if (via) {
    sha256Hex(via).then(function (hex) {
      if (hex === DM_TOKEN_HASH) unlock();
    });
  }

  try {
    if (sessionStorage.getItem(KEY) === HASH) {
      unlock();
      return;
    }
  } catch (e) { /* sessionStorage 사용 불가 시 매번 입력 */ }

  var form = document.getElementById("material-gate-form");
  var input = document.getElementById("material-gate-password");
  var error = document.getElementById("material-gate-error");
  if (!form || !input) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    sha256Hex(input.value).then(function (hex) {
      if (hex === HASH) {
        if (error) error.hidden = true;
        unlock();
      } else {
        if (error) {
          error.textContent = "비밀번호가 맞지 않아요. 다시 확인해 주세요.";
          error.hidden = false;
        }
        input.value = "";
        input.focus();
      }
    });
  });

  input.focus();
})();
