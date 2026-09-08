import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import emailjs from "@emailjs/browser";
import { Canvas } from "@react-three/fiber";

import Loader from "../components/Loader";
import Fox from "../models/Fox";
import useAlert from "../hooks/useAlert";
import Alert from "../components/Alert";

const Contact = () => {
  const formRef = useRef(null);
  const alertTimeoutRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [currentAnimation, setCurrentAnimation] = useState("idle");
  const [userInfo, setUserInfo] = useState(null);

  const { alert, showAlert, hideAlert } = useAlert();

  // --------------------------------------------------
  // Form change handler
  // --------------------------------------------------
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  // --------------------------------------------------
  // Fox animations
  // --------------------------------------------------
  const handleFocus = useCallback(() => {
    setCurrentAnimation("walk");
  }, []);

  const handleBlur = useCallback(() => {
    setCurrentAnimation("idle");
  }, []);

  // --------------------------------------------------
  // Get visitor IP / location information
  // --------------------------------------------------
  const getVisitorInfo = useCallback(async () => {
    try {
      const apiKey = import.meta.env.VITE_APP_IPINFO_API_KEY;

      if (!apiKey) {
        console.warn("IPInfo API key is not configured.");
        setUserInfo({});
        return;
      }

      const response = await fetch(
        `https://ipinfo.io/json?token=${apiKey}`
      );

      if (!response.ok) {
        throw new Error(
          `IPInfo request failed with status ${response.status}`
        );
      }

      const data = await response.json();

      setUserInfo(data);
    } catch (error) {
      console.error(
        "Error while fetching visitor details:",
        error
      );

      // Don't prevent the contact form from working
      // if the IP service fails.
      setUserInfo({});
    }
  }, []);

  // --------------------------------------------------
  // Get visitor information on page load
  // --------------------------------------------------
  useEffect(() => {
    getVisitorInfo();

    return () => {
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
      }
    };
  }, [getVisitorInfo]);

  // --------------------------------------------------
  // HTML escape helper
  // --------------------------------------------------
  const escapeHtml = useCallback((value = "") => {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }, []);

  // --------------------------------------------------
  // Collect browser/device information
  // --------------------------------------------------
  const getBrowserInfo = useCallback(() => {
    const screen = window.screen;

    let connectionInfo = {
      type: "N/A",
      effectiveType: "N/A",
      downlink: "N/A",
      rtt: "N/A",
      saveData: "N/A",
    };

    // Network Information API is not available in every browser.
    if (navigator.connection) {
      connectionInfo = {
        type: navigator.connection.type || "N/A",
        effectiveType:
          navigator.connection.effectiveType || "N/A",
        downlink:
          navigator.connection.downlink !== undefined
            ? `${navigator.connection.downlink} Mbps`
            : "N/A",
        rtt:
          navigator.connection.rtt !== undefined
            ? `${navigator.connection.rtt} ms`
            : "N/A",
        saveData:
          navigator.connection.saveData !== undefined
            ? navigator.connection.saveData
              ? "Yes"
              : "No"
            : "N/A",
      };
    }

    // navigator.userAgentData is supported in Chromium browsers.
    const userAgentData = navigator.userAgentData;

    const browserBrands = userAgentData?.brands
      ?.map((brand) => `${brand.brand} ${brand.version}`)
      .join(", ");

    return {
      userAgent: navigator.userAgent || "N/A",

      browser:
        browserBrands ||
        navigator.appName ||
        "N/A",

      platform:
        userAgentData?.platform ||
        navigator.platform ||
        "N/A",

      mobile:
        userAgentData?.mobile !== undefined
          ? userAgentData.mobile
            ? "Yes"
            : "No"
          : "N/A",

      language: navigator.language || "N/A",

      languages:
        navigator.languages?.length
          ? navigator.languages.join(", ")
          : "N/A",

      cookiesEnabled:
        navigator.cookieEnabled
          ? "Yes"
          : "No",

      online:
        navigator.onLine
          ? "Yes"
          : "No",

      doNotTrack:
        navigator.doNotTrack ||
        window.doNotTrack ||
        "N/A",

      // Screen information
      screenResolution:
        screen?.width && screen?.height
          ? `${screen.width} × ${screen.height}`
          : "N/A",

      availableScreenResolution:
        screen?.availWidth && screen?.availHeight
          ? `${screen.availWidth} × ${screen.availHeight}`
          : "N/A",

      colorDepth:
        screen?.colorDepth
          ? `${screen.colorDepth}-bit`
          : "N/A",

      pixelDepth:
        screen?.pixelDepth
          ? `${screen.pixelDepth}-bit`
          : "N/A",

      pixelRatio:
        window.devicePixelRatio || "N/A",

      viewport:
        window.innerWidth && window.innerHeight
          ? `${window.innerWidth} × ${window.innerHeight}`
          : "N/A",

      // Hardware information
      cpuCores:
        navigator.hardwareConcurrency || "N/A",

      deviceMemory:
        navigator.deviceMemory
          ? `${navigator.deviceMemory} GB`
          : "N/A",

      // Network
      connectionType: connectionInfo.type,
      effectiveConnection:
        connectionInfo.effectiveType,

      connectionSpeed:
        connectionInfo.downlink,

      connectionRtt:
        connectionInfo.rtt,

      dataSaver:
        connectionInfo.saveData,

      // Time
      timezone:
        Intl.DateTimeFormat().resolvedOptions()
          .timeZone || "N/A",

      timezoneOffset:
        `UTC${(() => {
          const offset = -new Date().getTimezoneOffset() / 60;

          if (offset === 0) return "";

          return offset > 0
            ? `+${offset}`
            : offset;
        })()}`,

      localTime:
        new Date().toLocaleString(),

      utcTime:
        new Date().toISOString(),

      // Website information
      pageUrl:
        window.location.href,

      referrer:
        document.referrer || "Direct visit",

      origin:
        window.location.origin,

      pathname:
        window.location.pathname,
    };
  }, []);

  // --------------------------------------------------


  // --------------------------------------------------
  // Submit
  // --------------------------------------------------
const handleSubmit = async (e) => {
  e.preventDefault();

  if (isLoading) return;

  setIsLoading(true);
  setCurrentAnimation("hit");

  try {
    const browserInfo = getBrowserInfo();
    const visitor = userInfo || {};

    console.log("🔥 NEW CONTACT CODE RUNNING");
console.log("🔥 FORM:", form);
console.log("🔥 VISITOR:", visitor);
console.log("🔥 BROWSER:", browserInfo);

    // await emailjs.send(
    //   import.meta.env.VITE_APP_EMAILJS_SERVICE_ID,
    //   import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID,
    //   {
    //     // -----------------------------
    //     // Sender
    //     // -----------------------------
    //     sender_name: form.name,
    //     sender_email: form.email,

    //     // EmailJS header
    //     from_name: form.name,
    //     from_email: form.email,
    //     reply_to: form.email,

    //     // -----------------------------
    //     // Receiver
    //     // -----------------------------
    //     to_name: "Akshat",
    //     to_email:
    //       import.meta.env.VITE_APP_OWNER_EMAIL_ID,

    //     // -----------------------------
    //     // Message
    //     // -----------------------------
    //     message: form.message,

    //     // -----------------------------
    //     // IP / Location
    //     // -----------------------------
    //     ip_address: visitor.ip || "N/A",
    //     city: visitor.city || "N/A",
    //     region: visitor.region || "N/A",
    //     country: visitor.country || "N/A",
    //     postal: visitor.postal || "N/A",
    //     coordinates: visitor.loc || "N/A",
    //     organization: visitor.org || "N/A",
    //     hostname: visitor.hostname || "N/A",

    //     // -----------------------------
    //     // Browser
    //     // -----------------------------
    //     browser: browserInfo.browser,
    //     user_agent: browserInfo.userAgent,
    //     platform: browserInfo.platform,
    //     mobile: browserInfo.mobile,

    //     language: browserInfo.language,
    //     languages: browserInfo.languages,

    //     // -----------------------------
    //     // Screen
    //     // -----------------------------
    //     screen_resolution:
    //       browserInfo.screenResolution,

    //     available_screen:
    //       browserInfo.availableScreenResolution,

    //     viewport: browserInfo.viewport,

    //     pixel_ratio:
    //       browserInfo.pixelRatio,

    //     color_depth:
    //       browserInfo.colorDepth,

    //     // -----------------------------
    //     // Hardware
    //     // -----------------------------
    //     cpu_cores:
    //       browserInfo.cpuCores,

    //     device_memory:
    //       browserInfo.deviceMemory,

    //     // -----------------------------
    //     // Browser state
    //     // -----------------------------
    //     cookies_enabled:
    //       browserInfo.cookiesEnabled,

    //     online:
    //       browserInfo.online,

    //     do_not_track:
    //       browserInfo.doNotTrack,

    //     // -----------------------------
    //     // Network
    //     // -----------------------------
    //     connection_type:
    //       browserInfo.connectionType,

    //     effective_connection:
    //       browserInfo.effectiveConnection,

    //     connection_speed:
    //       browserInfo.connectionSpeed,

    //     connection_rtt:
    //       browserInfo.connectionRtt,

    //     data_saver:
    //       browserInfo.dataSaver,

    //     // -----------------------------
    //     // Time
    //     // -----------------------------
    //     timezone:
    //       visitor.timezone ||
    //       browserInfo.timezone,

    //     local_time:
    //       browserInfo.localTime,

    //     utc_time:
    //       browserInfo.utcTime,

    //     // -----------------------------
    //     // Website
    //     // -----------------------------
    //     page_url:
    //       browserInfo.pageUrl,

    //     referrer:
    //       browserInfo.referrer,
    //   },
    //   import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY
    // );

    setIsLoading(false);

    showAlert({
      show: true,
      text: "Thanks for the message",
      type: "success",
    });

    alertTimeoutRef.current = setTimeout(() => {
      hideAlert(false);

      setForm({
        name: "",
        email: "",
        message: "",
      });

      setCurrentAnimation("idle");
    }, 1500);
  } catch (error) {
    console.error(
      "Failed to send contact form:",
      error
    );

    setIsLoading(false);
    setCurrentAnimation("idle");

    showAlert({
      show: true,
      text: "Oops! It seems your message wasn't sent successfully. Try again or mail at: toakshh@gmail.com",
      type: "danger",
    });
  }
};

  // --------------------------------------------------
  // JSX
  // --------------------------------------------------
  return (
    <section className="relative flex md:flex-row flex-col max-container">
      {alert.show && <Alert {...alert} />}

      {/* -------------------------------------------
          CONTACT FORM
      -------------------------------------------- */}
      <div className="flex-1 min-w-[50%] flex flex-col">
        <h1 className="head-text">
          Get in Touch
        </h1>

        <form
          ref={formRef}
          className="w-full flex flex-col gap-7 mt-14"
          onSubmit={handleSubmit}
        >
          {/* NAME */}
          <div>
            <label
              htmlFor="name"
              className="text-black-500 font-semibold"
            >
              Name
            </label>

            <input
              id="name"
              type="text"
              name="name"
              className="input"
              value={form.name}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required
              autoComplete="name"
              placeholder="Enter your name"
            />
          </div>

          {/* EMAIL */}
          <div>
            <label
              htmlFor="email"
              className="text-black-500 font-semibold"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              name="email"
              className="input"
              value={form.email}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required
              autoComplete="email"
              placeholder="Enter your email"
            />
          </div>

          {/* MESSAGE */}
          <div>
            <label
              htmlFor="message"
              className="text-black-500 font-semibold"
            >
              Message
            </label>

            <textarea
              id="message"
              name="message"
              rows={4}
              className="textarea"
              value={form.message}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required
              autoComplete="off"
              placeholder="Enter your message"
            />
          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            className="btn"
            disabled={isLoading}
            onFocus={handleFocus}
            onBlur={handleBlur}
          >
            {isLoading
              ? "Sending..."
              : "Send Message"}
          </button>
        </form>
      </div>

      {/* -------------------------------------------
          3D FOX
      -------------------------------------------- */}
      <div
        className="
          lg:w-1/2
          w-full
          lg:h-auto
          md:h-[550px]
          h-[350px]
        "
      >
        <Canvas
          camera={{
            position: [0, 0, 5],
            fov: 75,
            near: 0.1,
            far: 1000,
          }}
        >
          <directionalLight
            intensity={2.5}
            position={[0, 0, 1]}
          />

          <ambientLight intensity={0.5} />

          <Suspense fallback={<Loader />}>
            <Fox
              currentAnimation={currentAnimation}
              position={[0.5, 0.35, 0]}
              rotation={[12.6, -0.6, 0]}
              scale={[0.5, 0.5, 0.5]}
            />
          </Suspense>
        </Canvas>
      </div>
    </section>
  );
};

export default Contact;