(function () {
  const currentScript = document.currentScript;
  if (!currentScript) return;

  const BASE_URL = "https://cdn.jsdelivr.net/gh/asclients/acdn@main/asdb/libs/0.0.1/as/search";
  const WORKER_URL = "https://dbsearch.asupdatemedia518.workers.dev";
  const CONTACT_EMAIL = "contact@todaydb.com";
  const CACHE_TTL_MS = 24 * 60 * 60 * 1000; 
  const widgetId = "tdstore_" + Math.random().toString(36).substring(2, 9);

  const hostDomain = (window.location.hostname || "").toLowerCase().trim() || "unknown";
  const cacheKey = "tdstore_gate_" + hostDomain;

  function readCache() {
    try {
      const raw = window.localStorage.getItem(cacheKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.status || !parsed.expiresAt) return null;
      if (Date.now() > parsed.expiresAt) {
        window.localStorage.removeItem(cacheKey);
        return null;
      }
      return parsed.status;
    } catch (e) {
      return null;
    }
  }

  function writeCache(status) {
    try {
      window.localStorage.setItem(
        cacheKey,
        JSON.stringify({
          status: status,
          expiresAt: Date.now() + CACHE_TTL_MS
        })
      );
    } catch (e) {}
  }

  function renderBlockedNotice() {
    const noticeBox = document.createElement("div");
    noticeBox.style.cssText =
      "max-width:1020px; margin:20px auto; padding:14px 18px; border-radius:12px; background:#fff8f8; border:1px solid #f3d2d2; color:#444; font-family:'Hind Siliguri', -apple-system, sans-serif; font-size:14px; line-height:1.5; text-align:center;";
    noticeBox.innerHTML =
      'এই ওয়েবসাইটে <strong>Todaydb Store Search</strong> উইজেটটি বর্তমানে সক্রিয় নেই। বিস্তারিত বা অনুমোদনের জন্য অনুগ্রহ করে আমাদের সাথে যোগাযোগ করুন: <a href="mailto:' +
      CONTACT_EMAIL +
      '" style="color:#4f46e5; font-weight:600; text-decoration:underline;">' +
      CONTACT_EMAIL +
      "</a>";
    currentScript.after(noticeBox);
  }

  function renderWidget() {
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "width: 100%; position: relative; z-index: 9999;";

    const iframe = document.createElement("iframe");
    iframe.id = widgetId;
    iframe.title = "Todaydb Store Search";
    iframe.style.cssText =
      "border: none; width: 100%; height: auto; display: block; background: transparent; overflow: hidden;";

    iframe.srcdoc = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Search World</title>
    <link rel="stylesheet" href="${BASE_URL}/css/all.min.css">
    <script>window.TDSTORE_WIDGET_ID = "${widgetId}";<\/script>
    <script src="${BASE_URL}/js/all.min.js" defer><\/script>
</head>
<body style="margin:0; padding:0; background:transparent; overflow:hidden;">
    <div id="tdstoreparent">
        <div id="tdstorebar">
            <div class="tdstorebrand">
                <span class="tdstorelogo"></span>
                <span class="tdstoretext">Todaydb Store <span class="tdstorebeta">DEALS</span></span>
            </div>
            <div class="tdstoreinputwrap">
                <input autocomplete="off" id="tdstoreinput" placeholder="Search products..." type="text"/>
                <div id="tdstoreplaceholder"></div>
                <button aria-label="Search" class="tdstorebtn" id="tdstoresearchbtn" type="button">
                    <svg fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12.6071 6.13401C12.875 5.86618 13.3184 5.86618 13.5862 6.13401L19.4561 12.0039L13.5862 17.8737C13.3184 18.1416 12.875 18.1416 12.6071 17.8737C12.3393 17.6059 12.3393 17.1625 12.6071 16.8947L17.2018 12.3001H4.5C4.08579 12.3001 3.75 11.9643 3.75 11.5501C3.75 11.1359 4.08579 10.8001 4.5 10.8001H17.2018L12.6071 6.20549C12.3393 5.93766 12.3393 5.49425 12.6071 5.22642Z" fill="#000000"/>
                    </svg>
                </button>
            </div>
            <div id="tdstoresuggestions"></div>
        </div>
    </div>
    <div id="tdstoremodal">
        <div class="tdstoremodalcontent">
            <div class="tdstoremodalheader">
                <div class="tdstorebrand"><span class="tdstorelogo"></span> Todaydb Store Search</div>
                <span class="tdstoreclose" id="tdstoreclosebtn">&#10005;</span>
            </div>
            <div id="tdstoremodalbody">
                <div class="tdstoreresponse" id="tdstoreresponsecontainer"></div>
            </div>
        </div>
    </div>
</body>
</html>`;

    wrapper.appendChild(iframe);
    currentScript.after(wrapper);

    let latestFullHeight = 88;
    let latestIsModalOpen = false;
    let latestIsSticky = false;

    function applyIframeLayout() {
      if (latestIsModalOpen) {
        iframe.style.cssText =
          "border: none; display: block; background: transparent; overflow: hidden; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: 999999;";
      } else if (latestIsSticky) {
        const stickyHeight = Math.max(latestFullHeight + 130, 260);
        iframe.style.cssText =
          `border: none; display: block; background: transparent; overflow: hidden; position: fixed; top: 0; left: 0; width: 100vw; height: ${stickyHeight}px; z-index: 99999;`;
      } else {
        iframe.style.cssText =
          `border: none; display: block; background: transparent; overflow: hidden; position: absolute; top: 0; left: 0; width: 100%; height: ${latestFullHeight}px; z-index: 9999;`;
      }
    }

    window.addEventListener(
      "scroll",
      function () {
        const shouldStick = wrapper.getBoundingClientRect().top < -108;
        if (iframe.contentWindow) {
          iframe.contentWindow.postMessage(
            { type: "TDSTORE_SCROLL", id: widgetId, shouldStick: shouldStick },
            "*"
          );
        }
      },
      { passive: true }
    );

    window.addEventListener("message", function (event) {
      if (!event.data || event.data.type !== "TDSTORE_SYNC" || event.data.id !== widgetId) return;

      const { baseHeight, fullHeight, isModalOpen, isSticky } = event.data;
      if (typeof baseHeight === "number") wrapper.style.height = baseHeight + "px";
      if (typeof fullHeight === "number") latestFullHeight = fullHeight;
      latestIsModalOpen = Boolean(isModalOpen);
      latestIsSticky = Boolean(isSticky);
      applyIframeLayout();
    });
  }

  function applyStatus(status) {
    if (status === "blocked") {
      renderBlockedNotice();
    } else {
      renderWidget();
    }
  }

  const cachedStatus = readCache();
  if (cachedStatus) {
    applyStatus(cachedStatus);
    return;
  }

  fetch(WORKER_URL + "/check?domain=" + encodeURIComponent(hostDomain), { method: "GET" })
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      const status = data && data.status ? data.status : "Null";
      writeCache(status);
      applyStatus(status);
    })
    .catch(function () {
      renderWidget();
    });
})();
