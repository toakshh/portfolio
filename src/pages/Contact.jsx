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
  // Create formatted HTML email
  // --------------------------------------------------
  const createHtmlMessage = useCallback(
    (visitor, browserInfo) => {
      const safeName = escapeHtml(form.name);
      const safeEmail = escapeHtml(form.email);
      const safeMessage = escapeHtml(
        form.message
      ).replace(/\n/g, "<br />");

      const safe = (value) =>
        escapeHtml(value ?? "N/A");

      const location = [
        visitor.city,
        visitor.region,
        visitor.country,
      ]
        .filter(Boolean)
        .join(", ");

      return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Portfolio Contact</title>
</head>

<body style="
  margin: 0;
  padding: 30px 15px;
  background: #f3f4f6;
  font-family: Arial, Helvetica, sans-serif;
  color: #1f2937;
">

  <div style="
    max-width: 760px;
    margin: 0 auto;
    background: #ffffff;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #e5e7eb;
  ">

    <!-- HEADER -->
    <div style="
      background: #111827;
      padding: 28px 30px;
      color: #ffffff;
    ">

      <div style="
        font-size: 13px;
        color: #9ca3af;
        margin-bottom: 8px;
        text-transform: uppercase;
        letter-spacing: 1px;
      ">
        Portfolio Contact Form
      </div>

      <h1 style="
        margin: 0;
        font-size: 25px;
        line-height: 1.3;
      ">
        New Message Received
      </h1>

      <p style="
        margin: 10px 0 0;
        color: #d1d5db;
        font-size: 14px;
      ">
        Someone has contacted you through your portfolio.
      </p>

    </div>


    <!-- SENDER -->
    <div style="padding: 28px 30px;">

      <h2 style="
        margin: 0 0 18px;
        font-size: 18px;
        color: #111827;
      ">
        Sender Information
      </h2>

      <table style="
        width: 100%;
        border-collapse: collapse;
        font-size: 14px;
      ">

        <tr>
          <td style="
            padding: 10px 0;
            width: 160px;
            color: #6b7280;
            font-weight: 600;
            vertical-align: top;
          ">
            Name
          </td>

          <td style="
            padding: 10px 0;
            color: #111827;
          ">
            ${safeName}
          </td>
        </tr>


        <tr>
          <td style="
            padding: 10px 0;
            color: #6b7280;
            font-weight: 600;
          ">
            Email
          </td>

          <td style="
            padding: 10px 0;
          ">
            <a
              href="mailto:${safeEmail}"
              style="
                color: #2563eb;
                text-decoration: none;
              "
            >
              ${safeEmail}
            </a>
          </td>
        </tr>


        <tr>
          <td style="
            padding: 10px 0;
            color: #6b7280;
            font-weight: 600;
          ">
            IP Address
          </td>

          <td style="
            padding: 10px 0;
          ">
            ${safe(visitor.ip)}
          </td>
        </tr>


        <tr>
          <td style="
            padding: 10px 0;
            color: #6b7280;
            font-weight: 600;
          ">
            Location
          </td>

          <td style="
            padding: 10px 0;
          ">
            ${safe(location || "N/A")}
          </td>
        </tr>


        <tr>
          <td style="
            padding: 10px 0;
            color: #6b7280;
            font-weight: 600;
          ">
            Coordinates
          </td>

          <td style="
            padding: 10px 0;
          ">
            ${safe(visitor.loc)}
          </td>
        </tr>


        <tr>
          <td style="
            padding: 10px 0;
            color: #6b7280;
            font-weight: 600;
          ">
            Postal Code
          </td>

          <td style="
            padding: 10px 0;
          ">
            ${safe(visitor.postal)}
          </td>
        </tr>


        <tr>
          <td style="
            padding: 10px 0;
            color: #6b7280;
            font-weight: 600;
          ">
            Organization / ISP
          </td>

          <td style="
            padding: 10px 0;
          ">
            ${safe(visitor.org)}
          </td>
        </tr>


        <tr>
          <td style="
            padding: 10px 0;
            color: #6b7280;
            font-weight: 600;
          ">
            Hostname
          </td>

          <td style="
            padding: 10px 0;
            word-break: break-word;
          ">
            ${safe(visitor.hostname)}
          </td>
        </tr>


        <tr>
          <td style="
            padding: 10px 0;
            color: #6b7280;
            font-weight: 600;
          ">
            Timezone
          </td>

          <td style="
            padding: 10px 0;
          ">
            ${safe(
              visitor.timezone ||
                browserInfo.timezone
            )}
          </td>
        </tr>

      </table>

    </div>


    <!-- MESSAGE -->
    <div style="
      padding: 0 30px 28px;
    ">

      <h2 style="
        margin: 0 0 18px;
        font-size: 18px;
        color: #111827;
      ">
        Message
      </h2>

      <div style="
        background: #f9fafb;
        border: 1px solid #e5e7eb;
        border-left: 4px solid #6366f1;
        border-radius: 6px;
        padding: 18px 20px;
        font-size: 15px;
        line-height: 1.7;
        color: #374151;
        word-break: break-word;
      ">
        ${safeMessage}
      </div>

    </div>


    <!-- BROWSER -->
    <div style="
      padding: 28px 30px;
      border-top: 1px solid #e5e7eb;
      background: #fafafa;
    ">

      <h2 style="
        margin: 0 0 18px;
        font-size: 18px;
        color: #111827;
      ">
        Browser & Device
      </h2>

      <table style="
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
      ">

        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Browser
          </td>
          <td style="padding: 8px 0; word-break: break-word;">
            ${safe(browserInfo.browser)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Platform
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.platform)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Mobile Device
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.mobile)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Language
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.language)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Preferred Languages
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.languages)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Screen Resolution
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.screenResolution)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Available Screen
          </td>
          <td style="padding: 8px 0;">
            ${safe(
              browserInfo.availableScreenResolution
            )}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Browser Viewport
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.viewport)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Device Pixel Ratio
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.pixelRatio)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            CPU Cores
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.cpuCores)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Device Memory
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.deviceMemory)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Color Depth
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.colorDepth)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Cookies Enabled
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.cookiesEnabled)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Online
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.online)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Do Not Track
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.doNotTrack)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Connection
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.connectionType)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Effective Connection
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.effectiveConnection)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Connection Speed
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.connectionSpeed)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Connection RTT
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.connectionRtt)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Data Saver
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.dataSaver)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Timezone
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.timezone)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            Local Time
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.localTime)}
          </td>
        </tr>


        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">
            UTC Time
          </td>
          <td style="padding: 8px 0;">
            ${safe(browserInfo.utcTime)}
          </td>
        </tr>

      </table>

    </div>


    <!-- WEBSITE CONTEXT -->
    <div style="
      padding: 28px 30px;
      border-top: 1px solid #e5e7eb;
    ">

      <h2 style="
        margin: 0 0 18px;
        font-size: 18px;
        color: #111827;
      ">
        Website Context
      </h2>

      <table style="
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
      ">

        <tr>
          <td style="
            padding: 8px 0;
            width: 160px;
            font-weight: 600;
            color: #6b7280;
            vertical-align: top;
          ">
            Page URL
          </td>

          <td style="
            padding: 8px 0;
            word-break: break-all;
          ">
            ${safe(browserInfo.pageUrl)}
          </td>
        </tr>


        <tr>
          <td style="
            padding: 8px 0;
            font-weight: 600;
            color: #6b7280;
            vertical-align: top;
          ">
            Referrer
          </td>

          <td style="
            padding: 8px 0;
            word-break: break-all;
          ">
            ${safe(browserInfo.referrer)}
          </td>
        </tr>


        <tr>
          <td style="
            padding: 8px 0;
            font-weight: 600;
            color: #6b7280;
          ">
            Origin
          </td>

          <td style="
            padding: 8px 0;
            word-break: break-all;
          ">
            ${safe(browserInfo.origin)}
          </td>
        </tr>


        <tr>
          <td style="
            padding: 8px 0;
            font-weight: 600;
            color: #6b7280;
          ">
            Path
          </td>

          <td style="
            padding: 8px 0;
            word-break: break-all;
          ">
            ${safe(browserInfo.pathname)}
          </td>
        </tr>

      </table>

    </div>


    <!-- USER AGENT -->
    <div style="
      padding: 24px 30px;
      background: #111827;
      color: #ffffff;
    ">

      <div style="
        font-size: 12px;
        color: #9ca3af;
        margin-bottom: 8px;
      ">
        USER AGENT
      </div>

      <div style="
        font-size: 12px;
        line-height: 1.6;
        word-break: break-all;
        color: #d1d5db;
      ">
        ${safe(browserInfo.userAgent)}
      </div>

    </div>


    <!-- FOOTER -->
    <div style="
      padding: 18px 30px;
      background: #f3f4f6;
      color: #6b7280;
      font-size: 11px;
      text-align: center;
    ">
      Automatically generated by your portfolio contact form.
    </div>

  </div>

</body>
</html>
      `;
    },
    [escapeHtml, form.email, form.message, form.name]
  );

  // --------------------------------------------------
  // Submit
  // --------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setCurrentAnimation("hit");

    try {
      const browserInfo = getBrowserInfo();
      const visitor = userInfo || {};

      const htmlMessage = createHtmlMessage(
        visitor,
        browserInfo
      );

      await emailjs.send(
        import.meta.env.VITE_APP_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID,
        {
          // ------------------------------------------
          // Sender
          // ------------------------------------------
          from_name: form.name,
          from_email: form.email,

          // THIS IS THE IMPORTANT PART
          // Gmail's Reply button will use this.
          reply_to: form.email,

          // ------------------------------------------
          // Recipient
          // ------------------------------------------
          to_name: "Akshat",
          to_email:
            import.meta.env.VITE_APP_OWNER_EMAIL_ID,

          // ------------------------------------------
          // Main email body
          // ------------------------------------------
          message: htmlMessage,

          // ------------------------------------------
          // Individual variables
          // Useful if you want to use them
          // separately in EmailJS later.
          // ------------------------------------------
          sender_name: form.name,
          sender_email: form.email,

          ip_address: visitor.ip || "N/A",
          city: visitor.city || "N/A",
          region: visitor.region || "N/A",
          country: visitor.country || "N/A",
          postal: visitor.postal || "N/A",
          coordinates: visitor.loc || "N/A",
          organization: visitor.org || "N/A",
          hostname: visitor.hostname || "N/A",

          browser: browserInfo.browser,
          user_agent: browserInfo.userAgent,
          platform: browserInfo.platform,
          mobile: browserInfo.mobile,

          language: browserInfo.language,
          languages: browserInfo.languages,

          screen_resolution:
            browserInfo.screenResolution,

          available_screen:
            browserInfo.availableScreenResolution,

          viewport: browserInfo.viewport,

          pixel_ratio:
            browserInfo.pixelRatio,

          cpu_cores:
            browserInfo.cpuCores,

          device_memory:
            browserInfo.deviceMemory,

          color_depth:
            browserInfo.colorDepth,

          cookies_enabled:
            browserInfo.cookiesEnabled,

          online:
            browserInfo.online,

          do_not_track:
            browserInfo.doNotTrack,

          connection_type:
            browserInfo.connectionType,

          effective_connection:
            browserInfo.effectiveConnection,

          connection_speed:
            browserInfo.connectionSpeed,

          connection_rtt:
            browserInfo.connectionRtt,

          data_saver:
            browserInfo.dataSaver,

          timezone:
            visitor.timezone ||
            browserInfo.timezone,

          local_time:
            browserInfo.localTime,

          utc_time:
            browserInfo.utcTime,

          page_url:
            browserInfo.pageUrl,

          referrer:
            browserInfo.referrer,
        },
        import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY
      );

      // ----------------------------------------------
      // Success
      // ----------------------------------------------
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
      // ----------------------------------------------
      // Error
      // ----------------------------------------------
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