
    (function () {
      var recipientInput = document.getElementById("recipient");
      var messageInput = document.getElementById("message");
      var signatureInput = document.getElementById("signature");
      var recipientPreview = document.getElementById("letter-recipient");
      var messagePreview = document.getElementById("letter-message");
      var signaturePreview = document.getElementById("letter-signature");
      var letter = document.getElementById("letter");
      var photoInput = document.getElementById("photo-input");
      var photoControls = document.getElementById("photo-controls");
      var photoZoomInput = document.getElementById("photo-zoom");
      var photoFrame = document.getElementById("letter-photo-frame");
      var photoImage = document.getElementById("letter-photo");
      var photoCropModal = document.getElementById("photo-crop-modal");
      var photoCropStage = document.getElementById("crop-stage");
      var cropImage = document.getElementById("crop-image");
      var photoZoomValue = document.getElementById("photo-zoom-value");
      var snowContainer = document.getElementById("snowfall");
      var pageLoader = document.getElementById("page-loader");
      var pageContent = document.querySelector(".page");
      var musicToggle = document.getElementById("music-toggle");
      var musicIcon = musicToggle.querySelector("span");
      var backgroundMusic = document.getElementById("background-music-one");
      var designSelect = document.getElementById("design-style");
      var borderSelect = document.getElementById("border-style");
      var fontSelect = document.getElementById("font-style");
      var designPreview = document.getElementById("design-preview");
      var designPreviewIcon = document.getElementById("design-preview-icon");
      var designPreviewName = document.getElementById("design-preview-name");
      var designOptions = [];
      var borderOptions = [];
      var currentDesign;
      var currentBorder;
      var photoObjectUrl = null;
      var pendingPhotoUrl = null;
      var photoCommitToken = 0;
      var cropSessionToken = 0;
      var photoReady = false;
      var photoZoom = 1;
      var photoPositionX = 0.5;
      var photoPositionY = 0.5;
      var cropZoom = 1;
      var cropPositionX = 0.5;
      var cropPositionY = 0.5;
      var cropIsNewPhoto = false;
      var cropDrag = null;
      var musicMuted = false;
      var musicPlayPending = false;
      var loadingFallback;

      function hidePageLoader() {
        if (pageLoader.classList.contains("is-hidden")) {
          return;
        }
        window.clearTimeout(loadingFallback);
        pageLoader.classList.add("is-hidden");
        pageLoader.setAttribute("aria-hidden", "true");
        pageContent.setAttribute("aria-busy", "false");
      }

      loadingFallback = window.setTimeout(hidePageLoader, 10000);
      window.addEventListener("load", function () {
        window.setTimeout(hidePageLoader, 650);
      });

      function startBackgroundMusic() {
        if (musicPlayPending || !backgroundMusic.paused) {
          return;
        }
        musicPlayPending = true;
        backgroundMusic.volume = 1;
        backgroundMusic.muted = musicMuted;
        var playback = backgroundMusic.play();
        if (playback) {
          playback.then(function () {
            musicPlayPending = false;
          }).catch(function (error) {
            musicPlayPending = false;
            if (error.name !== "NotAllowedError") {
              console.error("No se pudo reproducir la música de fondo.", error);
            }
          });
        } else {
          musicPlayPending = false;
        }
      }

      function updateMusicButton() {
        musicIcon.textContent = musicMuted ? "🔇" : "🔊";
        musicToggle.setAttribute("aria-label", musicMuted ? "Activar música" : "Silenciar música");
        musicToggle.setAttribute("aria-pressed", String(musicMuted));
        backgroundMusic.muted = musicMuted;
      }

      musicToggle.addEventListener("click", function () {
        musicMuted = !musicMuted;
        updateMusicButton();
        startBackgroundMusic();
      });
      document.addEventListener("pointerdown", startBackgroundMusic);
      document.addEventListener("keydown", startBackgroundMusic);
      startBackgroundMusic();

      var designCategories = [
        {
          label: "Navidad clásica",
          icon: "🎄",
          bg: "#fffdf6",
          ink: "#34433b",
          accents: ["#a63d3d", "#9b2634", "#a27735", "#38704b", "#7c3d5f"],
          patterns: ["stars", "dots", "leaf", "none", "stripe"],
          names: ["Clásico de Nochebuena", "Carta de Santa", "Ramas de acebo", "Oro y champán", "Rojo terciopelo"]
        },
        {
          label: "Bosques de invierno",
          icon: "🌲",
          bg: "#f5faf4",
          ink: "#29483a",
          accents: ["#376b4a", "#547d56", "#688e7b", "#385f6a", "#77916a"],
          patterns: ["snow", "trees", "leaf", "stars", "dots"],
          names: ["Bosque nevado", "Pinos al amanecer", "Cabaña entre árboles", "Aurora del norte", "Ramas de abeto"]
        },
        {
          label: "Renos de Navidad",
          icon: "🦌",
          bg: "#fff9f3",
          ink: "#49382f",
          accents: ["#b64036", "#a64b34", "#9d3e48", "#a8553a", "#8d463b"],
          patterns: ["snow", "stars", "trees", "dots", "stripe"],
          imageIndexes: [0, 1, 2, 4],
          names: ["Reno de invierno", "Reno bajo la nieve", "Reno en el bosque", "Trineo y renos", "Renos y estrellas"]
        },
        {
          label: "Dulces navideños",
          icon: "🍬",
          bg: "#fff7f7",
          ink: "#583d43",
          accents: ["#bb4050", "#c15a67", "#a63d3d", "#7e4f72", "#43816e"],
          patterns: ["stripe", "dots", "stars", "snow", "leaf"],
          names: ["Bastones de caramelo", "Galletas de jengibre", "Dulce de menta", "Casita de azúcar", "Malvaviscos y cacao"]
        },
        {
          label: "Cielos de Navidad",
          icon: "✨",
          bg: "#f7f8ff",
          ink: "#333b58",
          accents: ["#556a9d", "#7271a8", "#527f8d", "#8b6b9b", "#b08745"],
          patterns: ["stars", "snow", "dots", "stripe", "stars"],
          names: ["Noche estrellada", "Luna de diciembre", "Aurora brillante", "Cielo azul invernal", "Estrella de Belén"]
        },
        {
          label: "Regalos y celebración",
          icon: "🎁",
          bg: "#fffaf0",
          ink: "#4b3b32",
          accents: ["#b34a47", "#48724e", "#c08a38", "#6a6493", "#a64e70"],
          patterns: ["stripe", "dots", "stars", "leaf", "snow"],
          names: ["Regalos con moño", "Noche de celebración", "Campanas doradas", "Luces de colores", "Brindis navideño"]
        },
        {
          label: "Pueblo y hogar",
          icon: "🏠",
          bg: "#faf7f0",
          ink: "#51473d",
          accents: ["#a34e43", "#5e7d63", "#a37d4e", "#597489", "#835c70"],
          patterns: ["trees", "snow", "dots", "leaf", "stars"],
          names: ["Pueblo nevado", "Ventana acogedora", "Chimenea encendida", "Noche en la villa", "Hogar en Navidad"]
        },
        {
          label: "Elegantes y sencillos",
          icon: "❄️",
          bg: "#fffefa",
          ink: "#3d4541",
          accents: ["#758c81", "#9a8061", "#647a8b", "#9c6e71", "#596a55"],
          patterns: ["none", "snow", "stripe", "dots", "stars"],
          names: ["Blanco invernal", "Verde salvia", "Plata y escarcha", "Dorado discreto", "Papel artesanal"]
        }
      ];

      var fontOptions = [
        { name: "Georgia", group: "Serifadas clásicas", family: 'Georgia, "Times New Roman", serif' },
        { name: "Palatino Linotype", group: "Serifadas clásicas", family: '"Palatino Linotype", "Book Antiqua", Palatino, serif' },
        { name: "Garamond", group: "Serifadas clásicas", family: 'Garamond, "Times New Roman", serif' },
        { name: "Times New Roman", group: "Serifadas clásicas", family: '"Times New Roman", Times, serif' },
        { name: "Book Antiqua", group: "Serifadas clásicas", family: '"Book Antiqua", Palatino, serif' },
        { name: "Baskerville", group: "Serifadas clásicas", family: 'Baskerville, "Palatino Linotype", serif' },
        { name: "Cambria", group: "Serifadas clásicas", family: 'Cambria, Georgia, serif' },
        { name: "Constantia", group: "Serifadas clásicas", family: 'Constantia, Georgia, serif' },
        { name: "Segoe Print", group: "Manuscritas", family: '"Segoe Print", "Comic Sans MS", cursive' },
        { name: "Comic Sans MS", group: "Manuscritas", family: '"Comic Sans MS", "Segoe Print", cursive' },
        { name: "Lucida Handwriting", group: "Manuscritas", family: '"Lucida Handwriting", "Segoe Print", cursive' },
        { name: "Brush Script MT", group: "Manuscritas", family: '"Brush Script MT", "Segoe Print", cursive' },
        { name: "Monotype Corsiva", group: "Manuscritas", family: '"Monotype Corsiva", "Segoe Print", cursive' },
        { name: "Bradley Hand", group: "Manuscritas", family: '"Bradley Hand", "Segoe Print", cursive' },
        { name: "Segoe Script", group: "Manuscritas", family: '"Segoe Script", "Segoe Print", cursive' },
        { name: "Arial", group: "Modernas", family: 'Arial, Helvetica, sans-serif' },
        { name: "Verdana", group: "Modernas", family: 'Verdana, Geneva, sans-serif' },
        { name: "Tahoma", group: "Modernas", family: 'Tahoma, Geneva, sans-serif' },
        { name: "Trebuchet MS", group: "Modernas", family: '"Trebuchet MS", Arial, sans-serif' },
        { name: "Courier New", group: "Monoespaciada", family: '"Courier New", Courier, monospace' }
      ];

      var borderStyles = [
        { name: "Línea fina", style: "solid", width: 2, inner: false, inset: 12, innerInset: 19, radius: 0 },
        { name: "Marco doble", style: "double", width: 4, inner: true, innerStyle: "solid", inset: 11, innerInset: 21, radius: 0 },
        { name: "Puntos de fiesta", style: "dotted", width: 5, inner: true, innerStyle: "solid", inset: 12, innerInset: 23, radius: 0 },
        { name: "Nieve a trazos", style: "dashed", width: 3, inner: true, innerStyle: "dotted", inset: 12, innerInset: 21, radius: 0 },
        { name: "Marco ancho", style: "solid", width: 6, inner: true, innerStyle: "solid", inset: 12, innerInset: 24, radius: 0 },
        { name: "Costura festiva", style: "dashed", width: 2, inner: true, innerStyle: "dashed", inset: 12, innerInset: 20, radius: 0 },
        { name: "Relieve clásico", style: "groove", width: 4, inner: true, innerStyle: "solid", inset: 12, innerInset: 22, radius: 0 },
        { name: "Marco elevado", style: "ridge", width: 4, inner: true, innerStyle: "double", inset: 12, innerInset: 22, radius: 0 },
        { name: "Esquinas suaves", style: "solid", width: 3, inner: true, innerStyle: "dashed", inset: 12, innerInset: 21, radius: 16 },
        { name: "Doble puntada", style: "double", width: 3, inner: true, innerStyle: "dotted", inset: 12, innerInset: 24, radius: 0 }
      ];
      var borderFamilies = [
        { label: "Rubí y granate", color: "#a63d3d" },
        { label: "Pino y acebo", color: "#39734c" },
        { label: "Oro y champán", color: "#b08a3d" },
        { label: "Hielo y cielo", color: "#668da3" },
        { label: "Canela y cacao", color: "#89624a" }
      ];

      function updateDate() {
        var dateText = new Intl.DateTimeFormat("es", {
          day: "numeric",
          month: "long",
          year: "numeric"
        }).format(new Date());
        document.getElementById("letter-date").textContent = dateText.charAt(0).toUpperCase() + dateText.slice(1);
      }

      function addOptionGroup(select, label) {
        var group = document.createElement("optgroup");
        group.label = label;
        select.appendChild(group);
        return group;
      }

      function hexToRgba(hex, alpha) {
        var value = hex.replace("#", "");
        var red = parseInt(value.slice(0, 2), 16);
        var green = parseInt(value.slice(2, 4), 16);
        var blue = parseInt(value.slice(4, 6), 16);
        return "rgba(" + red + ", " + green + ", " + blue + ", " + alpha + ")";
      }

      function lightenHex(hex, amount) {
        var value = hex.replace("#", "");
        var parts = [0, 2, 4].map(function (offset) {
          var channel = parseInt(value.slice(offset, offset + 2), 16);
          return Math.round(channel + (255 - channel) * amount).toString(16).padStart(2, "0");
        });
        return "#" + parts.join("");
      }

      function getDesignPattern(design, alpha) {
        var color = hexToRgba(design.accent, alpha);
        if (design.pattern === "snow") {
          return "radial-gradient(circle, " + color + " 1px, transparent 1.8px)";
        }
        if (design.pattern === "stars") {
          return "radial-gradient(circle at 8px 8px, " + color + " 1px, transparent 1.8px)";
        }
        if (design.pattern === "stripe") {
          return "repeating-linear-gradient(45deg, transparent 0 16px, " + color + " 17px 19px)";
        }
        if (design.pattern === "leaf") {
          return "radial-gradient(ellipse at 9px 9px, " + color + " 1px, transparent 2px)";
        }
        if (design.pattern === "trees") {
          return "linear-gradient(135deg, transparent 45%, " + color + " 46% 48%, transparent 49%)";
        }
        if (design.pattern === "dots") {
          return "radial-gradient(circle, " + color + " 1.5px, transparent 2px)";
        }
        return "none";
      }

      function buildDesignOptions() {
        var reindeerSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 190"><g opacity=".2"><g fill="none" stroke="#9c8976" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M56 62 43 40 27 35m17 5 2-23m4 30L26 48M124 62l13-22 16-5m-17 5-2-23m-4 35 23-8"/></g><path fill="#f3e8d8" stroke="#ad9d8b" stroke-width="3" d="M43 69q4-20 23-22h48q19 2 23 22l-5 48q-7 32-42 40-35-8-42-40z"/><path fill="#f7f0e5" d="M57 92q33-22 66 0l-4 31q-9 22-29 26-20-4-29-26z"/><ellipse cx="70" cy="82" rx="6" ry="8" fill="#81766b"/><ellipse cx="110" cy="82" rx="6" ry="8" fill="#81766b"/><circle cx="90" cy="112" r="13" fill="#b98f72" stroke="#98765e" stroke-width="3"/><path fill="#c2d0c0" d="M49 140q41 16 82 0l-8 17q-33 16-66 0z"/></g></svg>';
        var imageUrl = 'url("data:image/svg+xml,' + encodeURIComponent(reindeerSvg) + '")';
        designCategories.forEach(function (category) {
          var group = addOptionGroup(designSelect, category.label);
          category.names.forEach(function (name, index) {
            var design = {
              value: "design-" + designOptions.length,
              name: name,
              category: category.label,
              icon: category.icon,
              bg: category.bg,
              ink: category.ink,
              accent: category.accents[index],
              pattern: category.patterns[index],
              image: category.imageIndexes && category.imageIndexes.indexOf(index) !== -1 ? imageUrl : "none",
              illustration: category.imageIndexes && category.imageIndexes.indexOf(index) !== -1
            };
            designOptions.push(design);
            var option = document.createElement("option");
            option.value = design.value;
            option.textContent = design.name;
            group.appendChild(option);
          });
        });
      }

      function buildBorderOptions() {
        borderFamilies.forEach(function (family, familyIndex) {
          var group = addOptionGroup(borderSelect, family.label);
          borderStyles.forEach(function (style, styleIndex) {
            var border = {
              value: "border-" + borderOptions.length,
              name: style.name,
              color: family.color,
              style: style.style,
              width: style.width,
              inner: style.inner,
              innerStyle: style.innerStyle || "solid",
              inset: style.inset + (familyIndex % 2),
              innerInset: style.innerInset + (familyIndex % 2),
              radius: style.radius,
              family: family.label
            };
            borderOptions.push(border);
            var option = document.createElement("option");
            option.value = border.value;
            option.textContent = family.label + " · " + style.name;
            group.appendChild(option);
          });
        });
      }

      function buildFontOptions() {
        var groups = {};
        fontOptions.forEach(function (font, index) {
          if (!groups[font.group]) groups[font.group] = addOptionGroup(fontSelect, font.group);
          var option = document.createElement("option");
          option.value = "font-" + index;
          option.textContent = font.name;
          groups[font.group].appendChild(option);
        });
      }

      function applyDesign(design, index) {
        currentDesign = design;
        letter.style.setProperty("--letter-bg", design.bg);
        letter.style.setProperty("--letter-ink", design.ink);
        letter.style.setProperty("--letter-accent", design.accent);
        letter.style.setProperty("--design-pattern", getDesignPattern(design, 0.1));
        letter.style.setProperty("--design-image", design.image);
        letter.style.backgroundSize = "28px 28px, 135px auto";
        document.querySelector(".letter-emblem").textContent = design.illustration ?
          "🦌  ✦  " + design.icon : design.icon + "  ✦  " + design.icon;
        designPreview.style.backgroundColor = design.bg;
        designPreview.style.backgroundImage = getDesignPattern(design, 0.14) + ", " + design.image;
        designPreview.style.backgroundSize = "18px 18px, 56px 56px";
        designPreview.style.color = design.ink;
        designPreviewIcon.textContent = design.icon;
        designPreviewName.textContent = "Diseño " + (index + 1) + " de " + designOptions.length + " · " + design.name;
      }

      function applyBorder(border) {
        currentBorder = border;
        letter.style.setProperty("--border-inset", border.inset + "px");
        letter.style.setProperty("--border-width", border.width + "px");
        letter.style.setProperty("--border-style", border.style);
        letter.style.setProperty("--border-color", border.color);
        letter.style.setProperty("--border-radius", border.radius + "px");
        letter.style.setProperty("--inner-inset", border.innerInset + "px");
        letter.style.setProperty("--inner-width", border.inner ? "1px" : "0px");
        letter.style.setProperty("--inner-style", border.innerStyle);
        letter.style.setProperty("--inner-color", lightenHex(border.color, 0.45));
      }

      function applyFont(font) {
        letter.style.setProperty("--letter-font", font.family);
      }

      buildDesignOptions();
      buildBorderOptions();
      buildFontOptions();
      applyDesign(designOptions[0], 0);
      applyBorder(borderOptions[0]);
      applyFont(fontOptions[0]);

      recipientInput.addEventListener("input", function () {
        recipientPreview.textContent = recipientInput.value.trim() ? recipientInput.value.trim() + ":" : "Querida familia:";
      });
      messageInput.addEventListener("input", function () {
        messagePreview.textContent = messageInput.value.trim() || "Que esta Navidad llene tu hogar de alegría, amor y momentos inolvidables. Te deseo unas fiestas maravillosas y un año nuevo lleno de esperanza.";
      });
      signatureInput.addEventListener("input", function () {
        signaturePreview.textContent = signatureInput.value.trim() || "Tu nombre";
      });

      function applyCropToView(image, frame, zoom, positionX, positionY) {
        var frameSize = frame.clientWidth;
        if (!frameSize || !image.naturalWidth || !image.naturalHeight) return null;
        var aspect = image.naturalWidth / image.naturalHeight;
        var imageWidth = Math.max(frameSize, frameSize * aspect) * zoom;
        var imageHeight = Math.max(frameSize, frameSize / aspect) * zoom;
        var overflowX = Math.max(0, imageWidth - frameSize);
        var overflowY = Math.max(0, imageHeight - frameSize);
        positionX = overflowX ? Math.max(0, Math.min(1, positionX)) : 0.5;
        positionY = overflowY ? Math.max(0, Math.min(1, positionY)) : 0.5;
        image.style.width = imageWidth + "px";
        image.style.height = imageHeight + "px";
        image.style.left = -overflowX * positionX + "px";
        image.style.top = -overflowY * positionY + "px";
        return { positionX: positionX, positionY: positionY, overflowX: overflowX, overflowY: overflowY };
      }

      function updatePhotoCrop() {
        if (!photoReady) return;
        applyCropToView(photoImage, photoFrame, photoZoom, photoPositionX, photoPositionY);
      }

      function updateCropEditor() {
        var layout = applyCropToView(cropImage, photoCropStage, cropZoom, cropPositionX, cropPositionY);
        if (!layout) return null;
        cropPositionX = layout.positionX;
        cropPositionY = layout.positionY;
        photoZoomInput.value = cropZoom.toFixed(2);
        photoZoomValue.textContent = Math.round(cropZoom * 100) + "%";
        return layout;
      }

      function closeCropEditor() {
        photoCropModal.hidden = true;
        document.body.style.overflow = "";
        cropDrag = null;
        photoCropStage.classList.remove("is-dragging");
        cropSessionToken += 1;
      }

      function openCropEditor(sourceUrl, isNewPhoto) {
        cropSessionToken += 1;
        var session = cropSessionToken;
        var initialized = false;
        cropIsNewPhoto = isNewPhoto;
        function showEditor() {
          if (initialized || session !== cropSessionToken) return;
          initialized = true;
          cropZoom = isNewPhoto ? 1 : photoZoom;
          cropPositionX = isNewPhoto ? 0.5 : photoPositionX;
          cropPositionY = isNewPhoto ? 0.5 : photoPositionY;
          photoCropModal.hidden = false;
          document.body.style.overflow = "hidden";
          updateCropEditor();
          photoCropStage.focus();
        }
        cropImage.onload = showEditor;
        cropImage.onerror = function () {
          if (session !== cropSessionToken) return;
          if (isNewPhoto && pendingPhotoUrl === sourceUrl) {
            URL.revokeObjectURL(pendingPhotoUrl);
            pendingPhotoUrl = null;
            photoInput.value = "";
          }
          photoCropModal.hidden = true;
          document.body.style.overflow = "";
          document.getElementById("download-status").textContent = "No se pudo cargar esa imagen.";
          console.error("No se pudo cargar la imagen seleccionada para el recorte.");
        };
        cropImage.src = sourceUrl;
        if (cropImage.complete && cropImage.naturalWidth) showEditor();
      }

      photoInput.addEventListener("change", function () {
        var file = photoInput.files && photoInput.files[0];
        if (!file) return;
        if (file.type && file.type.indexOf("image/") !== 0) {
          photoInput.value = "";
          document.getElementById("download-status").textContent = "Selecciona un archivo de imagen válido.";
          return;
        }
        var imageUrl;
        try {
          imageUrl = URL.createObjectURL(file);
        } catch (error) {
          photoInput.value = "";
          document.getElementById("download-status").textContent = "No se pudo abrir la foto seleccionada.";
          console.error("No se pudo abrir la foto de la carta.", error);
          return;
        }
        photoCommitToken += 1;
        if (pendingPhotoUrl) URL.revokeObjectURL(pendingPhotoUrl);
        pendingPhotoUrl = imageUrl;
        openCropEditor(imageUrl, true);
      });

      function setCropZoom(value) {
        cropZoom = Math.max(1, Math.min(3, Math.round(value * 20) / 20));
        updateCropEditor();
      }
      photoZoomInput.addEventListener("input", function () {
        setCropZoom(parseFloat(photoZoomInput.value));
      });
      document.getElementById("photo-zoom-out").addEventListener("click", function () {
        setCropZoom(cropZoom - 0.1);
      });
      document.getElementById("photo-zoom-in").addEventListener("click", function () {
        setCropZoom(cropZoom + 0.1);
      });
      photoCropStage.addEventListener("pointerdown", function (event) {
        if (!cropImage.complete || !cropImage.naturalWidth) return;
        event.preventDefault();
        var layout = updateCropEditor();
        if (!layout) return;
        cropDrag = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          positionX: cropPositionX,
          positionY: cropPositionY,
          overflowX: layout.overflowX,
          overflowY: layout.overflowY
        };
        photoCropStage.classList.add("is-dragging");
        photoCropStage.setPointerCapture(event.pointerId);
      });
      photoCropStage.addEventListener("pointermove", function (event) {
        if (!cropDrag || cropDrag.pointerId !== event.pointerId) return;
        cropPositionX = cropDrag.overflowX ?
          cropDrag.positionX - (event.clientX - cropDrag.startX) / cropDrag.overflowX : 0.5;
        cropPositionY = cropDrag.overflowY ?
          cropDrag.positionY - (event.clientY - cropDrag.startY) / cropDrag.overflowY : 0.5;
        updateCropEditor();
      });
      function stopCropDrag(event) {
        if (!cropDrag || cropDrag.pointerId !== event.pointerId) return;
        cropDrag = null;
        photoCropStage.classList.remove("is-dragging");
      }
      photoCropStage.addEventListener("pointerup", stopCropDrag);
      photoCropStage.addEventListener("pointercancel", stopCropDrag);
      photoCropStage.addEventListener("keydown", function (event) {
        var deltaX = event.key === "ArrowLeft" ? -10 : event.key === "ArrowRight" ? 10 : 0;
        var deltaY = event.key === "ArrowUp" ? -10 : event.key === "ArrowDown" ? 10 : 0;
        if (!deltaX && !deltaY) return;
        event.preventDefault();
        var layout = updateCropEditor();
        if (!layout) return;
        cropPositionX = layout.overflowX ? cropPositionX - deltaX / layout.overflowX : 0.5;
        cropPositionY = layout.overflowY ? cropPositionY - deltaY / layout.overflowY : 0.5;
        updateCropEditor();
      });
      window.addEventListener("resize", function () {
        if (!photoCropModal.hidden) updateCropEditor();
      });

      function cancelCropEditor() {
        var wasNewPhoto = cropIsNewPhoto;
        closeCropEditor();
        photoCommitToken += 1;
        if (wasNewPhoto && pendingPhotoUrl) {
          URL.revokeObjectURL(pendingPhotoUrl);
          pendingPhotoUrl = null;
          photoInput.value = "";
          cropImage.removeAttribute("src");
        }
        if (photoObjectUrl) photoImage.src = photoObjectUrl;
        else photoImage.removeAttribute("src");
        cropIsNewPhoto = false;
        document.getElementById("download-status").textContent = wasNewPhoto ?
          "Se canceló el recorte; la foto no se añadió." : "Se conservaron los ajustes anteriores de la foto.";
        if (photoReady) document.getElementById("open-photo-crop-button").focus();
        else photoInput.focus();
      }
      document.getElementById("cancel-photo-crop-button").addEventListener("click", cancelCropEditor);
      document.getElementById("cancel-photo-crop-action").addEventListener("click", cancelCropEditor);
      photoCropModal.addEventListener("click", function (event) {
        if (event.target === photoCropModal) cancelCropEditor();
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !photoCropModal.hidden) cancelCropEditor();
      });

      document.getElementById("confirm-photo-crop-button").addEventListener("click", function () {
        photoZoom = cropZoom;
        photoPositionX = cropPositionX;
        photoPositionY = cropPositionY;
        if (!cropIsNewPhoto) {
          updatePhotoCrop();
          cropIsNewPhoto = false;
          closeCropEditor();
          document.getElementById("download-status").textContent = "Se actualizó el recorte de la foto.";
          document.getElementById("open-photo-crop-button").focus();
          return;
        }
        if (!pendingPhotoUrl) {
          document.getElementById("download-status").textContent = "No se encontró la foto para añadir.";
          return;
        }
        var newPhotoUrl = pendingPhotoUrl;
        var commit = ++photoCommitToken;
        photoImage.onload = function () {
          if (commit !== photoCommitToken) return;
          if (photoObjectUrl && photoObjectUrl !== newPhotoUrl) URL.revokeObjectURL(photoObjectUrl);
          photoObjectUrl = newPhotoUrl;
          if (pendingPhotoUrl === newPhotoUrl) pendingPhotoUrl = null;
          photoReady = true;
          photoFrame.hidden = false;
          photoControls.hidden = false;
          updatePhotoCrop();
          cropIsNewPhoto = false;
          closeCropEditor();
          document.getElementById("download-status").textContent =
            "Foto añadida con el recorte elegido. Puedes ajustarla cuando quieras.";
          document.getElementById("open-photo-crop-button").focus();
        };
        photoImage.onerror = function () {
          if (commit !== photoCommitToken) return;
          if (pendingPhotoUrl === newPhotoUrl) {
            URL.revokeObjectURL(pendingPhotoUrl);
            pendingPhotoUrl = null;
          }
          if (photoObjectUrl) photoImage.src = photoObjectUrl;
          else photoImage.removeAttribute("src");
          document.getElementById("download-status").textContent = "No se pudo añadir esa imagen.";
          console.error("No se pudo añadir la imagen recortada a la carta.");
        };
        photoImage.src = newPhotoUrl;
      });

      document.getElementById("open-photo-crop-button").addEventListener("click", function () {
        if (photoObjectUrl) openCropEditor(photoObjectUrl, false);
      });
      document.getElementById("remove-photo-button").addEventListener("click", function () {
        photoCommitToken += 1;
        cropSessionToken += 1;
        photoCropModal.hidden = true;
        document.body.style.overflow = "";
        if (pendingPhotoUrl) URL.revokeObjectURL(pendingPhotoUrl);
        if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
        pendingPhotoUrl = null;
        photoObjectUrl = null;
        photoReady = false;
        photoPositionX = 0.5;
        photoPositionY = 0.5;
        photoZoom = 1;
        photoInput.value = "";
        photoImage.removeAttribute("src");
        cropImage.removeAttribute("src");
        photoFrame.hidden = true;
        photoControls.hidden = true;
        document.getElementById("download-status").textContent = "Foto quitada de la carta.";
      });

      designSelect.addEventListener("change", function () {
        var index = parseInt(designSelect.value.slice("design-".length), 10);
        applyDesign(designOptions[index], index);
      });
      borderSelect.addEventListener("change", function () {
        var index = parseInt(borderSelect.value.slice("border-".length), 10);
        applyBorder(borderOptions[index]);
      });
      fontSelect.addEventListener("change", function () {
        var index = parseInt(fontSelect.value.slice("font-".length), 10);
        applyFont(fontOptions[index]);
      });

      function createLetterCanvas() {
        var rect = letter.getBoundingClientRect();
        var logicalWidth = Math.ceil(rect.width);
        var logicalHeight = Math.ceil(rect.height);
        var pixelScale = 3;
        var canvas = document.createElement("canvas");
        canvas.width = logicalWidth * pixelScale;
        canvas.height = logicalHeight * pixelScale;
        var context = canvas.getContext("2d");
        if (!context) throw new Error("No se pudo crear el lienzo de la carta.");
        context.scale(pixelScale, pixelScale);

        var letterStyle = window.getComputedStyle(letter);
        context.fillStyle = letterStyle.backgroundColor;
        context.fillRect(0, 0, logicalWidth, logicalHeight);

        context.save();
        context.globalAlpha = 0.1;
        context.fillStyle = currentDesign.accent;
        if (currentDesign.pattern === "stripe") {
          context.lineWidth = 2;
          for (var stripe = -logicalHeight; stripe < logicalWidth; stripe += 19) {
            context.beginPath();
            context.moveTo(stripe, 0);
            context.lineTo(stripe + logicalHeight, logicalHeight);
            context.strokeStyle = currentDesign.accent;
            context.stroke();
          }
        } else if (currentDesign.pattern !== "none") {
          for (var dotY = 8; dotY < logicalHeight; dotY += 28) {
            for (var dotX = 8; dotX < logicalWidth; dotX += 28) {
              context.beginPath();
              if (currentDesign.pattern === "stars") {
                context.moveTo(dotX, dotY - 2);
                context.lineTo(dotX + 1, dotY - 1);
                context.lineTo(dotX + 2, dotY);
                context.lineTo(dotX + 1, dotY + 1);
                context.lineTo(dotX, dotY + 2);
                context.lineTo(dotX - 1, dotY + 1);
                context.lineTo(dotX - 2, dotY);
                context.lineTo(dotX - 1, dotY - 1);
                context.closePath();
                context.fill();
              } else if (currentDesign.pattern === "leaf") {
                context.ellipse(dotX, dotY, 2, 1, Math.PI / 4, 0, Math.PI * 2);
                context.fill();
              } else if (currentDesign.pattern === "trees") {
                context.moveTo(dotX, dotY - 4);
                context.lineTo(dotX - 3, dotY + 2);
                context.lineTo(dotX + 3, dotY + 2);
                context.closePath();
                context.fill();
              } else {
                context.arc(dotX, dotY, currentDesign.pattern === "dots" ? 1.5 : 1, 0, Math.PI * 2);
                context.fill();
              }
            }
          }
        }
        context.restore();

        if (currentDesign.illustration) {
          var reindeerWidth = 135;
          var reindeerHeight = reindeerWidth * 190 / 180;
          context.save();
          context.globalAlpha = 0.2;
          context.translate(logicalWidth - 36 - reindeerWidth, logicalHeight - 42 - reindeerHeight);
          context.scale(reindeerWidth / 180, reindeerHeight / 190);
          context.lineWidth = 8;
          context.lineCap = "round";
          context.lineJoin = "round";
          context.strokeStyle = "#9c8976";
          context.beginPath();
          context.moveTo(56, 62); context.lineTo(43, 40); context.lineTo(27, 35);
          context.moveTo(44, 40); context.lineTo(46, 17);
          context.moveTo(48, 52); context.lineTo(26, 48);
          context.moveTo(124, 62); context.lineTo(137, 40); context.lineTo(153, 35);
          context.moveTo(136, 40); context.lineTo(134, 17);
          context.moveTo(132, 52); context.lineTo(154, 48);
          context.stroke();
          context.beginPath();
          context.ellipse(90, 105, 47, 62, 0, 0, Math.PI * 2);
          context.fillStyle = "#f3e8d8";
          context.fill();
          context.strokeStyle = "#ad9d8b";
          context.lineWidth = 3;
          context.stroke();
          context.beginPath();
          context.ellipse(70, 82, 6, 8, 0, 0, Math.PI * 2);
          context.ellipse(110, 82, 6, 8, 0, 0, Math.PI * 2);
          context.fillStyle = "#81766b";
          context.fill();
          context.beginPath();
          context.ellipse(90, 112, 9, 7, 0, 0, Math.PI * 2);
          context.fillStyle = "#b98f72";
          context.fill();
          context.fillStyle = "#c2d0c0";
          context.beginPath();
          context.moveTo(49, 140);
          context.quadraticCurveTo(90, 156, 131, 140);
          context.lineTo(123, 157);
          context.quadraticCurveTo(90, 173, 57, 157);
          context.closePath();
          context.fill();
          context.restore();
        }

        if (photoReady && photoImage.complete) {
          var frameRect = photoFrame.getBoundingClientRect();
          var imageRect = photoImage.getBoundingClientRect();
          var frameStyle = window.getComputedStyle(photoFrame);
          var frameX = frameRect.left - rect.left;
          var frameY = frameRect.top - rect.top;
          var borderWidth = parseFloat(frameStyle.borderTopWidth) || 0;
          var centerX = frameX + frameRect.width / 2;
          var centerY = frameY + frameRect.height / 2;
          context.save();
          context.beginPath();
          context.arc(centerX, centerY, Math.max(0, frameRect.width / 2 - borderWidth), 0, Math.PI * 2);
          context.clip();
          context.drawImage(photoImage, imageRect.left - rect.left, imageRect.top - rect.top,
            imageRect.width, imageRect.height);
          context.restore();
          if (borderWidth) {
            context.save();
            context.beginPath();
            context.arc(centerX, centerY, frameRect.width / 2 - borderWidth / 2, 0, Math.PI * 2);
            context.strokeStyle = frameStyle.borderTopColor;
            context.lineWidth = borderWidth;
            context.stroke();
            context.restore();
          }
        }

        function drawFrame(inset, width, style, color, radius) {
          if (!width) return;
          var x = inset + width / 2;
          var y = inset + width / 2;
          var frameWidth = logicalWidth - inset * 2 - width;
          var frameHeight = logicalHeight - inset * 2 - width;
          context.save();
          context.strokeStyle = color;
          context.lineWidth = width;
          if (style === "dotted") {
            context.setLineDash([1, 4]);
            context.lineCap = "round";
          } else if (style === "dashed") {
            context.setLineDash([7, 4]);
          }
          function strokeAt(dx, dy, rectWidth, rectHeight) {
            context.beginPath();
            if (radius && context.roundRect) {
              context.roundRect(x + dx, y + dy, rectWidth, rectHeight, radius);
            } else {
              context.rect(x + dx, y + dy, rectWidth, rectHeight);
            }
            context.stroke();
          }
          if (style === "double") {
            context.lineWidth = Math.max(1, width / 3);
            strokeAt(0, 0, frameWidth, frameHeight);
            strokeAt(width * 2 / 3, width * 2 / 3, frameWidth - width * 4 / 3, frameHeight - width * 4 / 3);
          } else if (style === "groove" || style === "ridge") {
            strokeAt(0, 0, frameWidth, frameHeight);
            context.strokeStyle = lightenHex(color, 0.48);
            strokeAt(width, width, frameWidth - width * 2, frameHeight - width * 2);
          } else {
            strokeAt(0, 0, frameWidth, frameHeight);
          }
          context.restore();
        }

        drawFrame(currentBorder.inset, currentBorder.width, currentBorder.style, currentBorder.color, currentBorder.radius);
        if (currentBorder.inner) {
          drawFrame(currentBorder.innerInset, 1, currentBorder.innerStyle, lightenHex(currentBorder.color, 0.45), currentBorder.radius);
        }

        function drawTextElement(element, wrap) {
          var style = window.getComputedStyle(element);
          var box = element.getBoundingClientRect();
          var x = box.left - rect.left;
          var y = box.top - rect.top;
          var width = box.width;
          var fontSize = parseFloat(style.fontSize) || 16;
          var lineHeight = parseFloat(style.lineHeight) || fontSize * 1.35;
          var lines = [];
          context.save();
          context.font = style.font;
          context.fillStyle = style.color;
          context.textBaseline = "top";
          context.textAlign = style.textAlign === "center" ? "center" :
            style.textAlign === "right" || style.textAlign === "end" ? "right" : "left";
          if ("letterSpacing" in context) context.letterSpacing = style.letterSpacing;
          if (wrap) {
            element.textContent.split(/\r?\n/).forEach(function (paragraph) {
              if (!paragraph) {
                lines.push("");
                return;
              }
              var line = "";
              paragraph.split(/\s+/).forEach(function (word) {
                var candidate = line ? line + " " + word : word;
                if (line && context.measureText(candidate).width > width) {
                  lines.push(line);
                  line = word;
                } else {
                  line = candidate;
                }
              });
              if (line) lines.push(line);
            });
          } else {
            lines = [element.textContent];
          }
          var textX = context.textAlign === "center" ? x + width / 2 :
            context.textAlign === "right" ? x + width : x;
          var textY = y + Math.max(0, (lineHeight - fontSize) / 2);
          lines.forEach(function (line, index) {
            context.fillText(line, textX, textY + index * lineHeight);
          });
          context.restore();
        }

        drawTextElement(document.querySelector(".letter-emblem"), false);
        drawTextElement(document.getElementById("letter-date"), false);
        drawTextElement(document.querySelector(".letter-title"), false);
        drawTextElement(recipientPreview, true);
        drawTextElement(messagePreview, true);
        drawTextElement(document.querySelector(".letter-signoff"), false);
        drawTextElement(signaturePreview, false);
        drawTextElement(document.querySelector(".letter-footer"), false);

        return canvas;
      }

      function createLetterPdf() {
        var pageWidth = 612;
        var pageHeight = 792;
        var pixelScale = 3;
        var canvas = createLetterCanvas();
        var logicalWidth = canvas.width / pixelScale;
        var logicalHeight = canvas.height / pixelScale;
        var jpegData = canvas.toDataURL("image/jpeg", 0.96).split(",")[1];
        var jpegBytes = window.atob(jpegData);
        var pdfImageWidth = logicalWidth;
        var pdfImageHeight = logicalHeight;
        var fitScale = Math.min(552 / pdfImageWidth, 732 / pdfImageHeight);
        pdfImageWidth *= fitScale;
        pdfImageHeight *= fitScale;
        var imageX = (pageWidth - pdfImageWidth) / 2;
        var imageY = (pageHeight - pdfImageHeight) / 2;
        var pageStream = "q\n" + pdfImageWidth.toFixed(2) + " 0 0 " + pdfImageHeight.toFixed(2) +
          " " + imageX.toFixed(2) + " " + imageY.toFixed(2) + " cm\n/Preview Do\nQ\n";
        var objects = [
          "<< /Type /Catalog /Pages 2 0 R >>",
          "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
          "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pageWidth + " " + pageHeight +
            "] /Resources << /XObject << /Preview 5 0 R >> >> /Contents 4 0 R >>",
          "<< /Length " + pageStream.length + " >>\nstream\n" + pageStream + "endstream",
          "<< /Type /XObject /Subtype /Image /Width " + canvas.width + " /Height " + canvas.height +
            " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpegBytes.length +
            " >>\nstream\n" + jpegBytes + "\nendstream"
        ];
        var pdf = "%PDF-1.4\n";
        var offsets = [0];
        objects.forEach(function (object, index) {
          offsets.push(pdf.length);
          pdf += (index + 1) + " 0 obj\n" + object + "\nendobj\n";
        });
        var xrefOffset = pdf.length;
        pdf += "xref\n0 " + (objects.length + 1) + "\n";
        pdf += "0000000000 65535 f \n";
        offsets.slice(1).forEach(function (offset) {
          pdf += String(offset).padStart(10, "0") + " 00000 n \n";
        });
        pdf += "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\n";
        pdf += "startxref\n" + xrefOffset + "\n%%EOF";

        var bytes = new Uint8Array(pdf.length);
        for (var i = 0; i < pdf.length; i += 1) {
          bytes[i] = pdf.charCodeAt(i) & 255;
        }
        return new Blob([bytes], { type: "application/pdf" });
      }

      function getDownloadFilename(extension) {
        var safeName = (recipientInput.value.trim() || "carta")
          .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
          .replace(/\s+/g, "-")
          .slice(0, 60);
        return "carta-navidad-" + safeName + "." + extension;
      }

      document.getElementById("download-button").addEventListener("click", function () {
        var status = document.getElementById("download-status");
        try {
          var pdfUrl = URL.createObjectURL(createLetterPdf());
          var downloadLink = document.createElement("a");
          downloadLink.href = pdfUrl;
          downloadLink.download = getDownloadFilename("pdf");
          document.body.appendChild(downloadLink);
          downloadLink.click();
          downloadLink.remove();
          status.textContent = "PDF descargado con el aspecto de la vista previa.";
          window.setTimeout(function () {
            URL.revokeObjectURL(pdfUrl);
          }, 1000);
        } catch (error) {
          status.textContent = "No se pudo crear el PDF. Intenta de nuevo o usa Imprimir.";
          console.error("No se pudo crear el PDF de la carta.", error);
        }
      });
      document.getElementById("download-image-button").addEventListener("click", function () {
        var status = document.getElementById("download-status");
        try {
          createLetterCanvas().toBlob(function (imageBlob) {
            if (!imageBlob) {
              status.textContent = "No se pudo crear la imagen PNG.";
              console.error("El navegador no pudo crear la imagen PNG de la carta.");
              return;
            }
            try {
              var imageUrl = URL.createObjectURL(imageBlob);
              var downloadLink = document.createElement("a");
              downloadLink.href = imageUrl;
              downloadLink.download = getDownloadFilename("png");
              document.body.appendChild(downloadLink);
              downloadLink.click();
              downloadLink.remove();
              status.textContent = "Imagen PNG descargada con el aspecto de la vista previa.";
              window.setTimeout(function () {
                URL.revokeObjectURL(imageUrl);
              }, 1000);
            } catch (error) {
              status.textContent = "No se pudo descargar la imagen PNG.";
              console.error("No se pudo descargar la imagen PNG de la carta.", error);
            }
          }, "image/png");
        } catch (error) {
          status.textContent = "No se pudo crear la imagen PNG.";
          console.error("No se pudo crear la imagen PNG de la carta.", error);
        }
      });
      document.getElementById("print-button").addEventListener("click", function () {
        window.print();
      });

      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var flakes = ["❄", "❅", "❆", "✦"];
        for (var i = 0; i < 32; i += 1) {
          var flake = document.createElement("span");
          flake.className = "snowflake";
          flake.textContent = flakes[Math.floor(Math.random() * flakes.length)];
          flake.style.left = Math.random() * 100 + "%";
          flake.style.fontSize = (8 + Math.random() * 13) + "px";
          flake.style.animationDuration = (9 + Math.random() * 15) + "s";
          flake.style.animationDelay = (-Math.random() * 20) + "s";
          flake.style.setProperty("--drift", (Math.random() * 110 - 55) + "px");
          snowContainer.appendChild(flake);
        }
      }

      updateDate();
      window.setInterval(updateDate, 60000);
    }());
  