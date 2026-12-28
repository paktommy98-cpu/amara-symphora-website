document.addEventListener("DOMContentLoaded", () => {

  // Smooth navigation
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const href = link.getAttribute("href");

      if (!href || href === "#") return;

      const target = document.querySelector(href);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
  });

  // Feature cards reveal
  const cards = document.querySelectorAll(".feature-card");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15
    });

    cards.forEach(card => observer.observe(card));
  } else {
    cards.forEach(card => card.classList.add("visible"));
  }

  // Dynamic footer year
  const footerYear = document.getElementById("footer-year");

  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  // AMARA Network Statistics
  const serverCount = document.getElementById("server-count");
  const userCount = document.getElementById("user-count");

  async function loadNetworkStats() {
    try {
      const response = await fetch("/api/stats", {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error("Network statistics unavailable");
      }

      const data = await response.json();

      if (
        typeof data.servers !== "number" ||
        typeof data.users !== "number"
      ) {
        throw new Error("Invalid statistics response");
      }

      if (serverCount) {
        serverCount.textContent = data.servers.toLocaleString("en-US");
      }

      if (userCount) {
        userCount.textContent = data.users.toLocaleString("en-US");
      }

    } catch (error) {
      console.warn("AMARA network statistics could not be loaded.");
    }
  }

  if (serverCount && userCount) {
    loadNetworkStats();
    setInterval(loadNetworkStats, 60000);
  }

  
  // Responsive AMARA showcase video
  const showcaseVideo = document.getElementById("amara-showcase-video");

  if (showcaseVideo) {
    const portraitSource =
      "assets/videos/AMARA_Symphora_promo_vertical_v4.mp4";

    const landscapeSource =
      "assets/videos/AMARA_Symphora_promo_v4.mp4";

    const portraitPhone = window.matchMedia(
      "(max-width: 600px) and (orientation: portrait)"
    );

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    function updateShowcaseVideo() {
      const nextSource = portraitPhone.matches
        ? portraitSource
        : landscapeSource;

      const currentSource = showcaseVideo.getAttribute("src");

      if (!currentSource || !currentSource.endsWith(nextSource)) {
        showcaseVideo.src = nextSource;
        showcaseVideo.load();
      }

      if (reduceMotion.matches) {
        showcaseVideo.pause();
        return;
      }

      showcaseVideo.play().catch(() => {
        // Browser may require visitor interaction.
      });
    }

    updateShowcaseVideo();

    if (portraitPhone.addEventListener) {
      portraitPhone.addEventListener("change", updateShowcaseVideo);
      reduceMotion.addEventListener("change", updateShowcaseVideo);
    } else {
      portraitPhone.addListener(updateShowcaseVideo);
      reduceMotion.addListener(updateShowcaseVideo);
    }
  }

  // Website initialization
  console.log("AMARA Symphora website initialized.");

});
