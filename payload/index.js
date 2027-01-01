window.LLMPayload = {
  container: null,
  configKey: "llm-nyan-config",
  wrapper: null,
  boundResize: null,
  boundStopResize: null,
  boundMouseMove: null,
  boundMouseUp: null,
  cycleIntervalId: null,
  // Incremented by every mount and unmount. Settings load asynchronously, so
  // a load that finishes after an unmount (or after a newer mount) must not
  // add a second GIF or start a second cycle timer.
  mountId: 0,

  // The core also passes the site's theme colours; this payload does not
  // use them.
  mount: function (targetElement, _theme) {
    this.container = targetElement;
    const mountId = ++this.mountId;
    const extAPI = typeof browser !== "undefined" ? browser : chrome;

    extAPI.storage.local
      .get({
        selectedGifs: ["https://media.giphy.com/media/sIIhZliB2McAo/giphy.gif"],
        randomizeGifs: false,
        randomizeInterval: 5,
        useProviderLayouts: false,
        lockGifSize: true,
        globalLayout: {},
        providerLayouts: {},
      })
      .then((data) => {
        if (mountId !== this.mountId || !this.container) return;

        this.wrapper = document.createElement("div");
        this.wrapper.className = "llm-nyan-widget";

        let pool = data.selectedGifs;
        if (!pool || pool.length === 0) {
          pool = ["https://media.giphy.com/media/sIIhZliB2McAo/giphy.gif"];
        }

        const activeUrl = data.randomizeGifs
          ? pool[Math.floor(Math.random() * pool.length)]
          : pool[0];

        const img = document.createElement("img");
        img.src = activeUrl;
        img.alt = "Loading GIF";
        img.draggable = false;

        if (data.randomizeGifs && pool.length > 1) {
          const ms = Math.max(1, data.randomizeInterval) * 1000;
          this.cycleIntervalId = setInterval(() => {
            if (img) img.src = pool[Math.floor(Math.random() * pool.length)];
          }, ms);
        }

        const providerName = window.LLMRegistry
          ? window.LLMRegistry.getActiveProvider().name
          : "Unknown";
        const savedConfig = data.useProviderLayouts
          ? data.providerLayouts[providerName] || {}
          : data.globalLayout || {};

        img.style.width = savedConfig.width || "300px";

        if (data.lockGifSize) {
          img.style.height = savedConfig.height || "300px";
          img.style.objectFit = "contain";
        } else {
          img.style.height = "auto";
        }

        if (savedConfig.left && savedConfig.top) {
          this.wrapper.style.left = savedConfig.left;
          this.wrapper.style.top = savedConfig.top;
          this.wrapper.style.transform = "none";
        }

        this.wrapper.appendChild(img);
        this.container.appendChild(this.wrapper);

        this.makeDraggable(this.wrapper);
        this.addResizeHandles(this.wrapper, img, data.lockGifSize);
      });
  },

  saveConfig: function (wrapper, img) {
    const extAPI = typeof browser !== "undefined" ? browser : chrome;
    const config = {
      width: img.style.width,
      height: img.style.height,
      left: wrapper.style.left,
      top: wrapper.style.top,
    };

    extAPI.storage.local
      .get({ useProviderLayouts: false, providerLayouts: {} })
      .then((data) => {
        if (data.useProviderLayouts) {
          const providerName = window.LLMRegistry
            ? window.LLMRegistry.getActiveProvider().name
            : "Unknown";
          const newProviderLayouts = data.providerLayouts;
          newProviderLayouts[providerName] = config;
          extAPI.storage.local.set({ providerLayouts: newProviderLayouts });
        } else {
          extAPI.storage.local.set({ globalLayout: config });
        }
      });
  },

  addResizeHandles: function (wrapper, img, isLocked) {
    const positions = ["nw", "ne", "sw", "se"];
    const self = this;

    positions.forEach((pos) => {
      const handle = document.createElement("div");
      handle.className = `resize-handle handle-${pos}`;
      wrapper.appendChild(handle);

      handle.onmousedown = function (e) {
        e.stopPropagation();
        e.preventDefault();

        const startX = e.clientX;
        const startWidth = img.offsetWidth;
        const startHeight = img.offsetHeight;
        const aspectRatio = startHeight / startWidth;

        const rect = wrapper.getBoundingClientRect();
        wrapper.style.transform = "none";
        wrapper.style.left = rect.left + "px";
        wrapper.style.top = rect.top + "px";

        const startLeft = rect.left;
        const startTop = rect.top;

        self.boundResize = function (event) {
          let deltaX = event.clientX - startX;
          let newWidth;

          if (pos.includes("w")) {
            newWidth = startWidth - deltaX;
          } else {
            newWidth = startWidth + deltaX;
          }

          newWidth = Math.max(100, newWidth);
          const actualDeltaX = newWidth - startWidth;
          const actualDeltaY = actualDeltaX * aspectRatio;

          img.style.width = newWidth + "px";

          if (isLocked) {
            img.style.height = startHeight + actualDeltaY + "px";
          } else {
            img.style.height = "auto";
          }

          if (pos.includes("w")) {
            wrapper.style.left = startLeft - actualDeltaX + "px";
          }
          if (pos.includes("n")) {
            wrapper.style.top = startTop - actualDeltaY + "px";
          }
        };

        self.boundStopResize = function () {
          document.removeEventListener("mousemove", self.boundResize);
          document.removeEventListener("mouseup", self.boundStopResize);
          self.saveConfig(wrapper, img);
        };

        document.addEventListener("mousemove", self.boundResize);
        document.addEventListener("mouseup", self.boundStopResize);
      };
    });
  },

  makeDraggable: function (element) {
    const self = this;
    element.onmousedown = function (event) {
      if (event.target.classList.contains("resize-handle")) return;
      event.preventDefault();

      const rect = element.getBoundingClientRect();
      const shiftX = event.clientX - rect.left;
      const shiftY = event.clientY - rect.top;

      element.style.transform = "none";
      element.style.left = rect.left + "px";
      element.style.top = rect.top + "px";

      self.boundMouseMove = function (e) {
        element.style.left = e.clientX - shiftX + "px";
        element.style.top = e.clientY - shiftY + "px";
      };

      self.boundMouseUp = function () {
        document.removeEventListener("mousemove", self.boundMouseMove);
        document.removeEventListener("mouseup", self.boundMouseUp);
        self.saveConfig(element, element.querySelector("img"));
      };

      document.addEventListener("mousemove", self.boundMouseMove);
      document.addEventListener("mouseup", self.boundMouseUp);
    };
  },

  unmount: function () {
    this.mountId++;

    if (this.cycleIntervalId) {
      clearInterval(this.cycleIntervalId);
      this.cycleIntervalId = null;
    }

    if (this.boundResize)
      document.removeEventListener("mousemove", this.boundResize);
    if (this.boundStopResize)
      document.removeEventListener("mouseup", this.boundStopResize);
    if (this.boundMouseMove)
      document.removeEventListener("mousemove", this.boundMouseMove);
    if (this.boundMouseUp)
      document.removeEventListener("mouseup", this.boundMouseUp);

    this.container = null;
    this.wrapper = null;
  },
};
