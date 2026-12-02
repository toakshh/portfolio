import { useCallback, useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";

import { profile, socialLinks } from "../constants";
import Reveal from "./Reveal";
import RevealText from "./RevealText";

/**
 * Reusable form field
 */
const Field = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  textarea = false,
}) => {
  const common =
    "w-full bg-transparent border-b border-paper/20 py-3 text-paper text-lg placeholder-paper-faint/60 outline-none focus:border-ember transition-colors";

  return (
    <label className="block">
      <span className="label">{label}</span>

      {textarea ? (
        <textarea
          name={name}
          required
          rows={4}
          value={value}
          onChange={onChange}
          placeholder="Tell me what you're building…"
          className={`${common} resize-none mt-2`}
        />
      ) : (
        <input
          type={type}
          name={name}
          required
          value={value}
          onChange={onChange}
          autoComplete={name === "name" ? "name" : "email"}
          placeholder={
            name === "name"
              ? "Your name"
              : "you@company.com"
          }
          className={`${common} mt-2`}
        />
      )}
    </label>
  );
};

/**
 * Contact page
 */
const Contact = () => {
  const formRef = useRef(null);
  const toastTimeoutRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [userInfo, setUserInfo] = useState({});

  /**
   * --------------------------------------------------
   * Fetch visitor IP / location information
   * --------------------------------------------------
   */
  useEffect(() => {
    const token =
      import.meta.env.VITE_APP_IPINFO_API_KEY;

    if (!token) {
      console.warn(
        "VITE_APP_IPINFO_API_KEY is not configured."
      );

      return;
    }

    let cancelled = false;

    const fetchVisitorInfo = async () => {
      try {
        const response = await fetch(
          `https://ipinfo.io/json?token=${token}`
        );

        if (!response.ok) {
          throw new Error(
            `IPInfo request failed: ${response.status}`
          );
        }

        const data = await response.json();

        if (!cancelled) {
          setUserInfo(data);
        }
      } catch (error) {
        console.warn(
          "Unable to fetch visitor information:",
          error
        );

        // Contact form should continue working even
        // when the IP service is unavailable.
        if (!cancelled) {
          setUserInfo({});
        }
      }
    };

    fetchVisitorInfo();

    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * --------------------------------------------------
   * Cleanup toast timeout
   * --------------------------------------------------
   */
  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  /**
   * --------------------------------------------------
   * Form change handler
   * --------------------------------------------------
   */
  const onChange = useCallback((e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }, []);

  /**
   * --------------------------------------------------
   * Browser / device information
   * --------------------------------------------------
   */
  const getBrowserInfo = useCallback(() => {
    const screen = window.screen;
    const connection = navigator.connection;

    /**
     * Chromium browsers expose additional
     * user-agent information through userAgentData.
     */
    const userAgentData = navigator.userAgentData;

    const browserBrands =
      userAgentData?.brands
        ?.map(
          (brand) =>
            `${brand.brand} ${brand.version}`
        )
        .join(", ") || "N/A";

    return {
      // Browser
      browser: browserBrands,

      userAgent:
        navigator.userAgent || "N/A",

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

      // Language
      language:
        navigator.language || "N/A",

      languages:
        navigator.languages?.length
          ? navigator.languages.join(", ")
          : "N/A",

      // Browser state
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

      // Screen
      screenResolution:
        screen?.width && screen?.height
          ? `${screen.width} × ${screen.height}`
          : "N/A",

      availableScreenResolution:
        screen?.availWidth &&
        screen?.availHeight
          ? `${screen.availWidth} × ${screen.availHeight}`
          : "N/A",

      viewport:
        window.innerWidth &&
        window.innerHeight
          ? `${window.innerWidth} × ${window.innerHeight}`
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

      // Hardware
      cpuCores:
        navigator.hardwareConcurrency ||
        "N/A",

      deviceMemory:
        navigator.deviceMemory
          ? `${navigator.deviceMemory} GB`
          : "N/A",

      // Network
      connectionType:
        connection?.type || "N/A",

      effectiveConnection:
        connection?.effectiveType || "N/A",

      connectionSpeed:
        connection?.downlink !== undefined
          ? `${connection.downlink} Mbps`
          : "N/A",

      connectionRtt:
        connection?.rtt !== undefined
          ? `${connection.rtt} ms`
          : "N/A",

      dataSaver:
        connection?.saveData !== undefined
          ? connection.saveData
            ? "Yes"
            : "No"
          : "N/A",

      // Time
      timezone:
        Intl.DateTimeFormat().resolvedOptions()
          .timeZone || "N/A",

      timezoneOffset: (() => {
        const offset =
          -new Date().getTimezoneOffset() / 60;

        if (offset === 0) {
          return "UTC";
        }

        return offset > 0
          ? `UTC+${offset}`
          : `UTC${offset}`;
      })(),

      localTime:
        new Date().toLocaleString(),

      utcTime:
        new Date().toISOString(),

      // Website
      pageUrl:
        window.location.href,

      origin:
        window.location.origin,

      pathname:
        window.location.pathname,

      referrer:
        document.referrer || "Direct visit",
    };
  }, []);

  /**
   * --------------------------------------------------
   * Show toast
   * --------------------------------------------------
   */
  const showToast = useCallback((toastData) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }

    setToast(toastData);

    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 6000);
  }, []);

  /**
   * --------------------------------------------------
   * Submit contact form
   * --------------------------------------------------
   */
  const onSubmit = async (e) => {
    e.preventDefault();

    if (loading) {
      return;
    }

    setLoading(true);

    try {
      const browserInfo = getBrowserInfo();

      const visitor = userInfo || {};

      /**
       * Keep all EmailJS variables separate.
       *
       * Do NOT combine metadata with message.
       */
      const templateParams = {
        // ==========================================
        // SENDER
        // ==========================================

        sender_name: form.name,
        sender_email: form.email,

        // EmailJS headers
        from_name: form.name,
        from_email: form.email,
        reply_to: form.email,

        // ==========================================
        // RECEIVER
        // ==========================================

        to_name: profile.firstName,
        to_email:
          import.meta.env
            .VITE_APP_OWNER_EMAIL_ID ||
          profile.email,

        // ==========================================
        // MESSAGE
        // ==========================================

        message: form.message,

        // ==========================================
        // IP / LOCATION
        // ==========================================

        ip_address:
          visitor.ip || "N/A",

        city:
          visitor.city || "N/A",

        region:
          visitor.region || "N/A",

        country:
          visitor.country || "N/A",

        postal:
          visitor.postal || "N/A",

        coordinates:
          visitor.loc || "N/A",

        organization:
          visitor.org || "N/A",

        hostname:
          visitor.hostname || "N/A",

        // ==========================================
        // BROWSER
        // ==========================================

        browser:
          browserInfo.browser,

        user_agent:
          browserInfo.userAgent,

        platform:
          browserInfo.platform,

        mobile:
          browserInfo.mobile,

        // ==========================================
        // LANGUAGE
        // ==========================================

        language:
          browserInfo.language,

        languages:
          browserInfo.languages,

        // ==========================================
        // SCREEN
        // ==========================================

        screen_resolution:
          browserInfo.screenResolution,

        available_screen:
          browserInfo.availableScreenResolution,

        viewport:
          browserInfo.viewport,

        color_depth:
          browserInfo.colorDepth,

        pixel_depth:
          browserInfo.pixelDepth,

        pixel_ratio:
          browserInfo.pixelRatio,

        // ==========================================
        // HARDWARE
        // ==========================================

        cpu_cores:
          browserInfo.cpuCores,

        device_memory:
          browserInfo.deviceMemory,

        // ==========================================
        // BROWSER STATE
        // ==========================================

        cookies_enabled:
          browserInfo.cookiesEnabled,

        online:
          browserInfo.online,

        do_not_track:
          browserInfo.doNotTrack,

        // ==========================================
        // NETWORK
        // ==========================================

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

        // ==========================================
        // TIME
        // ==========================================

        timezone:
          visitor.timezone ||
          browserInfo.timezone,

        timezone_offset:
          browserInfo.timezoneOffset,

        local_time:
          browserInfo.localTime,

        utc_time:
          browserInfo.utcTime,

        // ==========================================
        // WEBSITE
        // ==========================================

        page_url:
          browserInfo.pageUrl,

        origin:
          browserInfo.origin,

        pathname:
          browserInfo.pathname,

        referrer:
          browserInfo.referrer,
      };

      // Useful while testing.
      console.log(
        "EmailJS template params:",
        templateParams
      );

      await emailjs.send(
        import.meta.env
          .VITE_APP_EMAILJS_SERVICE_ID,

        import.meta.env
          .VITE_APP_EMAILJS_TEMPLATE_ID,

        templateParams,

        import.meta.env
          .VITE_APP_EMAILJS_PUBLIC_KEY
      );

      // ==========================================
      // SUCCESS
      // ==========================================

      showToast({
        ok: true,
        text: "Sent — I'll reply soon.",
      });

      setForm({
        name: "",
        email: "",
        message: "",
      });
    } catch (error) {
      console.error(
        "Failed to send contact form:",
        error
      );

      // ==========================================
      // ERROR
      // ==========================================

      showToast({
        ok: false,
        text: `Couldn't send. Email me at ${profile.email}.`,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative py-28 sm:py-40"
    >
      <div className="container-x">

        {/* ========================================
            SECTION HEADER
        ========================================= */}

        <div className="flex items-center gap-4 label mb-12">
          <span className="text-ember">
            06
          </span>

          <span className="rule max-w-[60px]" />

          <span>
            Contact
          </span>
        </div>


        {/* ========================================
            TITLE
        ========================================= */}

        <RevealText
          as="h2"
          className="
            display
            font-light
            text-paper
            text-[clamp(2.4rem,8vw,6.5rem)]
          "
          lines={[
            "Let's build",
            <>
              something{" "}
              <span className="italic">
                good.
              </span>
            </>,
          ]}
        />


        {/* ========================================
            CONTACT CONTENT
        ========================================= */}

        <div
          className="
            mt-16
            grid
            lg:grid-cols-[1fr_1fr]
            gap-14
            lg:gap-24
            items-start
          "
        >

          {/* ======================================
              CONTACT INFORMATION
          ======================================= */}

          <Reveal>
            <div>

              <a
                href={`mailto:${profile.email}`}
                data-cursor="hover"
                className="
                  ul-link
                  display
                  italic
                  text-2xl
                  sm:text-4xl
                  text-paper
                  break-all
                "
              >
                {profile.email}
              </a>


              {/* --------------------------------
                  PROFILE DETAILS
              --------------------------------- */}

              <div
                className="
                  mt-10
                  grid
                  grid-cols-2
                  gap-y-6
                  label
                "
              >

                {/* Location */}

                <div>
                  <p className="text-paper-faint">
                    Based in
                  </p>

                  <p
                    className="
                      text-paper
                      mt-1
                      normal-case
                      tracking-normal
                      font-sans
                    "
                  >
                    {profile.location}
                  </p>
                </div>


                {/* Availability */}

                <div>
                  <p className="text-paper-faint">
                    Status
                  </p>

                  <p
                    className="
                      text-emerald-400
                      mt-1
                      normal-case
                      tracking-normal
                      font-sans
                    "
                  >
                    ● {profile.availability}
                  </p>
                </div>


                {/* Social Links */}

                <div
                  className="
                    col-span-2
                    flex
                    gap-6
                    pt-2
                    flex-wrap
                  "
                >
                  {socialLinks.map((social) => (
                    <a
                      key={social.name}
                      href={social.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="hover"
                      className="
                        ul-link
                        text-paper
                        hover:text-ember
                        transition-colors
                      "
                    >
                      {social.name} ↗
                    </a>
                  ))}
                </div>

              </div>
            </div>
          </Reveal>


          {/* ======================================
              CONTACT FORM
          ======================================= */}

          <Reveal delay={120}>
            <form
              ref={formRef}
              onSubmit={onSubmit}
              className="space-y-8"
            >

              {/* Name */}

              <Field
                label="Name"
                name="name"
                value={form.name}
                onChange={onChange}
              />


              {/* Email */}

              <Field
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
              />


              {/* Message */}

              <Field
                label="Message"
                name="message"
                textarea
                value={form.message}
                onChange={onChange}
              />


              {/* Submit */}

              <div
                className="
                  flex
                  items-center
                  gap-5
                  flex-wrap
                "
              >

                <button
                  type="submit"
                  disabled={loading}
                  data-cursor="hover"
                  className="
                    btn-solid
                    disabled:opacity-60
                    disabled:cursor-not-allowed
                  "
                >
                  {loading
                    ? "Sending…"
                    : "Send message →"}
                </button>


                {/* Toast */}

                {toast && (
                  <span
                    className={`
                      text-sm
                      ${
                        toast.ok
                          ? "text-emerald-400"
                          : "text-ember"
                      }
                    `}
                  >
                    {toast.text}
                  </span>
                )}

              </div>
            </form>
          </Reveal>

        </div>
      </div>
    </section>
  );
};

export default Contact;