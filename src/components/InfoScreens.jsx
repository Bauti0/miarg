"use client";

import { ArrowLeft, Car } from "lucide-react";
import { BottomNav } from "./HomeScreen";
import { EmptySlot } from "./HomeScreen";
import { FONT_STACK } from "../lib/format";
import { useSession } from "../lib/store";

export function NovedadesScreen() {
  let { setView: e } = useSession();
  return (
    <div
      className="app-screen"
      style={{
        backgroundColor: "#f0f0f0",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: "80px",
        }}
      >
        <svg viewBox="0 0 100 100" width="130" height="130">
          <path
            d="M 55 23 L 75 23 C 78.3 23 81 25.7 81 29 L 81 74 C 81 77.3 78.3 80 75 80 L 55 80"
            fill="none"
            stroke="#4139be"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="23"
            y="12"
            width="46"
            height="68"
            rx="4"
            fill="#ffffff"
            stroke="#4139be"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="33" y1="30" x2="55" y2="30" stroke="#4139be" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="33" y1="46" x2="55" y2="46" stroke="#4139be" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="33" y1="62" x2="55" y2="62" stroke="#4139be" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
        <p
          style={{
            color: "#2c2c2c",
            fontSize: "16px",
            fontWeight: 600,
            textAlign: "center",
            width: "280px",
            lineHeight: 1.4,
            margin: "24px 0 30px",
            fontFamily: FONT_STACK,
          }}
        >
          No hay novedades para mostrar en
          <br />
          este momento
        </p>
        <button
          onClick={() => e("home")}
          style={{
            background: "#3530BA",
            color: "#fff",
            fontSize: "16px",
            fontWeight: 700,
            width: "88%",
            padding: "16px 0",
            border: "none",
            borderRadius: "30px",
            cursor: "pointer",
            fontFamily: FONT_STACK,
          }}
        >
          Volver al inicio
        </button>
      </div>
    </div>
  );
}
export function TelefonosScreen() {
  return (
    <div
      className="app-screen"
      style={{
        backgroundColor: "#efefef",
      }}
    >
      <div
        style={{
          padding: "12px 12px 0",
        }}
      >
        {[
          {
            number: "911",
            label: "Central de emergencias nacionales",
          },
          {
            number: "144",
            label: "Víctimas de violencia",
          },
          {
            number: "107",
            label: "Emergencias Médicas",
          },
          {
            number: "100",
            label: "Bomberos",
          },
          {
            number: "102",
            label: "La línea de las chicas y los chicos",
          },
          {
            number: "103",
            label: "Defensa Civil",
          },
          {
            number: "106",
            label: "Emergencia Náutica",
          },
          {
            number: "135",
            label: "Asistencia al Suicida",
          },
        ].map((e, t) => (
          <div
            key={t}
            style={{
              background: "#fff",
              borderRadius: "10px",
              padding: "16px 20px",
              marginBottom: "10px",
              display: "flex",
              alignItems: "center",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              border: "1px solid #eaeaea",
            }}
          >
            <div
              style={{
                fontSize: "26px",
                fontWeight: 800,
                color: "#362FC1",
                fontFamily: "'Kapra Neue', 'KapraNeue', sans-serif",
                width: "64px",
                textAlign: "left",
                flexShrink: 0,
              }}
            >
              {e.number}
            </div>
            <div
              style={{
                width: "1px",
                height: "32px",
                backgroundColor: "#e2e2e7",
                margin: "0 16px",
              }}
            />
            <div
              style={{
                flex: 1,
                minWidth: 0,
                fontSize: "15px",
                color: "#1c1c1e",
                fontWeight: 600,
                fontFamily: FONT_STACK,
                lineHeight: 1.2,
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textAlign: "left",
              }}
            >
              {e.label}
            </div>
            <div
              style={{
                flexShrink: 0,
                marginLeft: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src="/icons/icon-telefono.webp"
                alt="Teléfono"
                style={{
                  width: "44px",
                  height: "30px",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export function SaludScreen() {
  let { setView: e, setMenuOpen: t } = useSession();
  return (
    <div
      className="app-screen"
      style={{
        backgroundColor: "#f5f6fa",
      }}
    >
      <EmptySlot />
      <header
        style={{
          background: "#3333cc",
          color: "white",
          padding: "55px 16px 16px",
          display: "flex",
          alignItems: "center",
          height: "60px",
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <svg
          onClick={() => e("home")}
          style={{
            marginRight: "16px",
            cursor: "pointer",
            width: "24px",
            height: "24px",
          }}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path d="M19 12H5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M12 19L5 12L12 5"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h1
          style={{
            margin: 0,
            fontSize: "18px",
            fontWeight: 600,
            color: "#fff",
            fontFamily: FONT_STACK,
          }}
        >
          Salud
        </h1>
      </header>
      <div
        style={{
          padding: "20px 20px 40px",
        }}
      >
        <h2
          style={{
            fontSize: "17px",
            fontWeight: 700,
            color: "#333",
            margin: "0 0 12px",
            letterSpacing: "-0.2px",
            fontFamily: FONT_STACK,
          }}
        >
          Credenciales
        </h2>
        <div
          style={{
            background: "#fff",
            borderRadius: "8px",
            border: "1px solid #dcdce0",
            display: "flex",
            alignItems: "center",
            padding: "16px",
            marginBottom: "12px",
            cursor: "pointer",
            boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
          }}
        >
          <svg
            width="38"
            height="26"
            viewBox="0 0 38 26"
            fill="none"
            stroke="#3333cc"
            strokeWidth="1.2"
            style={{
              flexShrink: 0,
            }}
          >
            <rect x="2" y="2" width="34" height="22" rx="3" />
            <circle cx="19" cy="13" r="3.5" />
            <path
              d="M19 6v3.5 M19 16.5v3.5 M12 13h3.5 M22.5 13h3.5 M14 8l2.5 2.5 M21.5 18l2.5 2.5 M24 8l-2.5 2.5 M14 18l2.5-2.5"
              strokeWidth="1"
            />
            <circle cx="19" cy="5" r="0.8" fill="#3333cc" />
            <circle cx="19" cy="21" r="0.8" fill="#3333cc" />
            <circle cx="11" cy="13" r="0.8" fill="#3333cc" />
            <circle cx="27" cy="13" r="0.8" fill="#3333cc" />
            <circle cx="13" cy="7" r="0.8" fill="#3333cc" />
            <circle cx="25" cy="19" r="0.8" fill="#3333cc" />
            <circle cx="25" cy="7" r="0.8" fill="#3333cc" />
            <circle cx="13" cy="19" r="0.8" fill="#3333cc" />
          </svg>
          <div
            style={{
              width: "1px",
              height: "34px",
              background: "#e5e5ea",
              marginLeft: "12px",
              marginRight: "16px",
              flexShrink: 0,
            }}
          />
          <div
            style={{
              fontSize: "15px",
              fontWeight: 700,
              color: "#222",
              flex: 1,
              lineHeight: 1.3,
              fontFamily: FONT_STACK,
            }}
          >
            Certificado de vacunación
            <br />
            COVID 19
          </div>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            style={{
              flexShrink: 0,
            }}
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="#8e8e93"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div
          style={{
            background: "#fff",
            borderRadius: "8px",
            border: "1px solid #dcdce0",
            display: "flex",
            alignItems: "center",
            padding: "16px",
            marginBottom: "12px",
            cursor: "pointer",
            boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
          }}
        >
          <svg
            width="38"
            height="26"
            viewBox="0 0 38 26"
            fill="none"
            stroke="#3333cc"
            strokeWidth="1.2"
            style={{
              flexShrink: 0,
            }}
          >
            <rect x="2" y="2" width="34" height="22" rx="3" />
            <path
              d="M14.5 10.5 C14.5 8, 9.5 8, 9.5 11.5 C9.5 15, 14.5 18.5, 14.5 18.5 C14.5 18.5, 19.5 15, 19.5 11.5 C19.5 8, 14.5 8, 14.5 10.5 Z"
              strokeLinejoin="round"
            />
            <line x1="23" y1="9" x2="31" y2="9" strokeLinecap="round" />
            <line x1="23" y1="13" x2="31" y2="13" strokeLinecap="round" />
            <line x1="23" y1="17" x2="28" y2="17" strokeLinecap="round" />
          </svg>
          <div
            style={{
              width: "1px",
              height: "34px",
              background: "#e5e5ea",
              marginLeft: "12px",
              marginRight: "16px",
              flexShrink: 0,
            }}
          />
          <div
            style={{
              fontSize: "15px",
              fontWeight: 700,
              color: "#222",
              flex: 1,
              lineHeight: 1.3,
              fontFamily: FONT_STACK,
            }}
          >
            Donación de órganos
          </div>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            style={{
              flexShrink: 0,
            }}
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="#8e8e93"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2
          style={{
            fontSize: "17px",
            fontWeight: 700,
            color: "#333",
            margin: "28px 0 12px",
            letterSpacing: "-0.2px",
            fontFamily: FONT_STACK,
          }}
        >
          Más información de salud
        </h2>
        <div
          style={{
            background: "#fff",
            borderRadius: "8px",
            border: "1px solid #dcdce0",
            marginBottom: "24px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "18px 16px",
            }}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#3333cc"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                flexShrink: 0,
              }}
            >
              <g transform="rotate(45 12 12)">
                <path d="M12 2v4" />
                <path d="M9 2h6" />
                <rect x="9" y="6" width="6" height="11" rx="1" />
                <path d="M9 8h2" />
                <path d="M9 11h2" />
                <path d="M9 14h2" />
                <path d="M10 17v1h4v-1" />
                <path d="M12 18v4" />
              </g>
            </svg>
            <div
              style={{
                width: "1px",
                height: "34px",
                background: "#e5e5ea",
                marginLeft: "12px",
                marginRight: "16px",
                flexShrink: 0,
              }}
            />
            <div
              style={{
                fontSize: "15px",
                fontWeight: 700,
                color: "#222",
                flex: 1,
                lineHeight: 1.3,
                fontFamily: FONT_STACK,
              }}
            >
              Vacunas de calendario
            </div>
          </div>
          <hr
            style={{
              height: "1px",
              background: "#e5e5ea",
              border: "none",
              margin: 0,
            }}
          />
          <div
            style={{
              padding: "20px 20px 24px",
            }}
          >
            <p
              style={{
                fontSize: "14px",
                color: "#444",
                lineHeight: 1.45,
                margin: "0 0 18px",
                fontFamily: FONT_STACK,
              }}
            >
              Consultá tus vacunas de calendario registradas en el Ministerio de Salud de la Nación.
            </p>
            <p
              style={{
                fontSize: "14px",
                color: "#444",
                lineHeight: 1.45,
                margin: "0 0 18px",
                fontFamily: FONT_STACK,
              }}
            >
              Es posible que algunas dosis aplicadas no se muestren porque el registro es obligatorio desde el
              2023.
            </p>
            <button
              onClick={() => {
                (window.scrollTo({
                  top: 0,
                  behavior: "instant",
                }),
                  t(true));
              }}
              style={{
                width: "100%",
                background: "#fff",
                color: "#3333cc",
                border: "1.5px solid #3333cc",
                padding: "13px",
                borderRadius: "25px",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: FONT_STACK,
                display: "block",
                textAlign: "center",
              }}
            >
              Ver vacunas
            </button>
          </div>
        </div>
      </div>
      <BottomNav activeTab="home" />
    </div>
  );
}
export function CobrosScreen() {
  let { setView: e } = useSession();
  return (
    <div
      className="app-screen"
      style={{
        backgroundColor: "#f5f6fa",
      }}
    >
      <EmptySlot />
      <header
        style={{
          background: "#3333cc",
          color: "white",
          padding: "55px 16px 16px",
          display: "flex",
          alignItems: "center",
          height: "60px",
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <svg
          onClick={() => e("home")}
          style={{
            marginRight: "16px",
            cursor: "pointer",
            width: "24px",
            height: "24px",
          }}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path d="M19 12H5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M12 19L5 12L12 5"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h1
          style={{
            margin: 0,
            fontSize: "18px",
            fontWeight: 600,
            color: "#fff",
            fontFamily: FONT_STACK,
          }}
        >
          Cobros
        </h1>
      </header>
      <div
        style={{
          padding: "20px",
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: "8px",
            border: "1px solid #e0e0e0",
            padding: "24px 20px",
            marginBottom: "16px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
          }}
        >
          <h2
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#222",
              margin: "0 0 14px",
              fontFamily: FONT_STACK,
            }}
          >
            Actualización de datos - PAS
          </h2>
          <p
            style={{
              fontSize: "15px",
              color: "#444",
              lineHeight: 1.45,
              margin: "0 0 24px",
              fontFamily: FONT_STACK,
            }}
          >
            Si sos beneficiario del Programa de Acompañamiento Social debés completar el formulario de
            actualización de datos.
          </p>
          <button
            style={{
              width: "100%",
              background: "#3333cc",
              color: "#fff",
              border: "none",
              padding: "10px",
              borderRadius: "25px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: FONT_STACK,
              display: "block",
              textAlign: "center",
            }}
          >
            Ingresar
          </button>
        </div>
        <div
          style={{
            background: "#fff",
            borderRadius: "8px",
            border: "1px solid #e0e0e0",
            padding: "24px 20px",
            marginBottom: "16px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
          }}
        >
          <h2
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#222",
              margin: "0 0 14px",
              fontFamily: FONT_STACK,
            }}
          >
            ¿Necesitás ayuda?
          </h2>
          <p
            style={{
              fontSize: "15px",
              color: "#444",
              lineHeight: 1.45,
              margin: "0 0 24px",
              fontFamily: FONT_STACK,
            }}
          >
            Podés realizar consultas o denunciar cualquier irregularidad en los programas del Ministerio de
            Capital Humano de manera segura y confidencial.
          </p>
          <button
            style={{
              width: "100%",
              background: "#3333cc",
              color: "#fff",
              border: "none",
              padding: "10px",
              borderRadius: "25px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: FONT_STACK,
              display: "block",
              textAlign: "center",
            }}
          >
            Contactanos
          </button>
        </div>
      </div>
      <BottomNav activeTab="home" />
    </div>
  );
}
export function HijosScreen() {
  let { setView: e } = useSession();
  return (
    <div
      className="app-screen"
      style={{
        backgroundColor: "#f5f6fa",
      }}
    >
      <EmptySlot />
      <header
        style={{
          background: "#3333cc",
          color: "white",
          padding: "55px 16px 16px",
          display: "flex",
          alignItems: "center",
          height: "60px",
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <svg
          onClick={() => e("home")}
          style={{
            marginRight: "16px",
            cursor: "pointer",
            width: "24px",
            height: "24px",
          }}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path d="M19 12H5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M12 19L5 12L12 5"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h1
          style={{
            margin: 0,
            fontSize: "18px",
            fontWeight: 600,
            color: "#fff",
            fontFamily: FONT_STACK,
          }}
        >
          Hijos
        </h1>
      </header>
      <div
        style={{
          padding: "20px",
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: "8px",
            border: "1px solid #e0e0e0",
            boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              padding: "24px 20px",
            }}
          >
            <h2
              style={{
                fontSize: "17px",
                fontWeight: 700,
                color: "#222",
                margin: 0,
                lineHeight: 1.35,
                fontFamily: FONT_STACK,
              }}
            >
              Asociá a tus hijos menores a tu perfil para acceder a sus documentos.
            </h2>
          </div>
          <hr
            style={{
              height: "1px",
              background: "#f0f0f5",
              border: "none",
              margin: 0,
            }}
          />
          <div
            style={{
              padding: "24px 20px",
            }}
          >
            <p
              style={{
                fontSize: "15px",
                color: "#444",
                lineHeight: 1.45,
                margin: "0 0 24px",
                fontFamily: FONT_STACK,
              }}
            >
              Recordá que sólo vas a poder asociar a tus hijos menores de 18 años que estén declarados en
              RENAPER.
            </p>
            <button
              style={{
                width: "100%",
                background: "#3333cc",
                color: "#fff",
                border: "none",
                padding: "10px",
                borderRadius: "25px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: FONT_STACK,
                display: "block",
                textAlign: "center",
              }}
            >
              Asociar un hijo/a
            </button>
          </div>
        </div>
      </div>
      <BottomNav activeTab="home" />
    </div>
  );
}
export function TramitesScreen() {
  let { setView: e } = useSession();
  return (
    <div
      className="app-screen"
      style={{
        backgroundColor: "#f5f6fa",
      }}
    >
      <EmptySlot />
      <header
        style={{
          background: "#3333cc",
          color: "white",
          padding: "55px 16px 16px",
          display: "flex",
          alignItems: "center",
          height: "60px",
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <svg
          onClick={() => e("home")}
          style={{
            marginRight: "16px",
            cursor: "pointer",
            width: "24px",
            height: "24px",
          }}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path d="M19 12H5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M12 19L5 12L12 5"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h1
          style={{
            margin: 0,
            fontSize: "18px",
            fontWeight: 600,
            color: "#fff",
            fontFamily: FONT_STACK,
          }}
        >
          Trámites
        </h1>
      </header>
      <div
        style={{
          padding: "20px",
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: "8px",
            border: "1px solid #e0e0e0",
            marginBottom: "16px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              padding: "20px",
            }}
          >
            <p
              style={{
                fontSize: "15px",
                color: "#444",
                lineHeight: 1.45,
                margin: "0 0 20px",
                fontFamily: FONT_STACK,
              }}
            >
              {"Consultá más trámites en "}
              <span
                style={{
                  color: "#5b8def",
                  textDecoration: "none",
                }}
              >
                TramitAR
              </span>
              {" o sacá un turno en "}
              <span
                style={{
                  color: "#5b8def",
                  textDecoration: "none",
                }}
              >
                Turnos
              </span>
            </p>
            <button
              style={{
                width: "100%",
                background: "#3333cc",
                color: "#fff",
                border: "none",
                padding: "10px",
                borderRadius: "25px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: FONT_STACK,
                display: "block",
                textAlign: "center",
              }}
            >
              Ir a Turnos
            </button>
          </div>
        </div>
        <div
          style={{
            background: "#fff",
            borderRadius: "8px",
            border: "1px solid #e0e0e0",
            marginBottom: "16px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "18px 16px",
            }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#3333cc"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                flexShrink: 0,
                marginRight: "16px",
              }}
            >
              <path d="M9 18h4v1H9zM10 20h2v1h-2z" />
              <path d="M11 16a5 5 0 10-3.5-8.5 5.5 5.5 0 00.5 7.5v1h6v-1a5.5 5.5 0 001.5-6" />
              <path d="M17 14s1-1 1-3a3 3 0 00-3-3" strokeDasharray="2 2" />
              <path d="M16 20c1.5 0 2.5-1 2.5-2.5S17 15 17 15s-1.5 2.5-1.5 4c0 1.5.5 1 2 1z" />
            </svg>
            <div
              style={{
                width: "1px",
                height: "34px",
                background: "#e5e5ea",
                marginRight: "16px",
              }}
            />
            <div
              style={{
                fontSize: "16px",
                fontWeight: 700,
                color: "#222",
                flex: 1,
                lineHeight: 1.3,
                fontFamily: FONT_STACK,
              }}
            >
              Subsidios a la luz, gas y garrafa
            </div>
          </div>
          <hr
            style={{
              height: "1px",
              background: "#f0f0f5",
              border: "none",
              margin: 0,
            }}
          />
          <div
            style={{
              padding: "20px",
            }}
          >
            <p
              style={{
                fontSize: "15px",
                color: "#444",
                lineHeight: 1.45,
                margin: "0 0 20px",
                fontFamily: FONT_STACK,
              }}
            >
              No existe un registro con tu DNI. Verificá si alguno de tus convivientes realizó la inscripción
              y sino, completá la solicitud
            </p>
            <button
              style={{
                width: "100%",
                background: "#3333cc",
                color: "#fff",
                border: "none",
                padding: "10px",
                borderRadius: "25px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: FONT_STACK,
                display: "block",
                textAlign: "center",
              }}
            >
              Solicitar subsidios
            </button>
          </div>
          <hr
            style={{
              height: "1px",
              background: "#f0f0f5",
              border: "none",
              margin: 0,
            }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "16px 20px",
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#3333cc"
              strokeWidth="1.5"
              style={{
                flexShrink: 0,
                marginRight: "16px",
              }}
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 8h.01" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div
              style={{
                color: "#444",
                fontSize: "14px",
                lineHeight: 1.4,
                fontFamily: FONT_STACK,
              }}
            >
              Para más información ingresá a<br />
              <span
                style={{
                  color: "#3333cc",
                  fontWeight: 600,
                }}
              >
                www.argentina.gob.ar/subsidios
              </span>
            </div>
          </div>
        </div>
      </div>
      <BottomNav activeTab="home" />
    </div>
  );
}
export function TrabajoScreen() {
  let { user: e, setView: t } = useSession(),
    i = e?.dni?.nombre || "",
    o = e?.dni?.apellido || "",
    r = e?.dni?.dniNumero || "",
    a = r ? `20${r.replace(/\D/g, "")}5` : "00000000000";
  return (
    <div
      className="app-screen"
      style={{
        backgroundColor: "#f0f0f0",
      }}
    >
      <header
        style={{
          background: "#362FC1",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "55px 16px 16px",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <button
          onClick={() => t("home")}
          style={{
            background: "none",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            position: "absolute",
            left: "16px",
            top: "55px",
          }}
        >
          <ArrowLeft size={24} />
        </button>
        <span
          style={{
            color: "#fff",
            fontSize: "17px",
            fontWeight: 600,
            fontFamily: FONT_STACK,
          }}
        >
          Trabajo
        </span>
      </header>
      <div
        style={{
          padding: "16px 12px",
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: "12px",
            padding: "24px 20px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <div
            style={{
              marginBottom: "20px",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "12px",
                color: "#9e9e9e",
                fontFamily: FONT_STACK,
                marginBottom: "4px",
              }}
            >
              Nombre
            </p>
            <p
              style={{
                margin: 0,
                fontSize: "16px",
                fontWeight: 600,
                color: "#333",
                fontFamily: FONT_STACK,
              }}
            >
              {i.toUpperCase()}
            </p>
          </div>
          <div
            style={{
              marginBottom: "20px",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "12px",
                color: "#9e9e9e",
                fontFamily: FONT_STACK,
                marginBottom: "4px",
              }}
            >
              Apellido
            </p>
            <p
              style={{
                margin: 0,
                fontSize: "16px",
                fontWeight: 600,
                color: "#333",
                fontFamily: FONT_STACK,
              }}
            >
              {o.toUpperCase()}
            </p>
          </div>
          <div
            style={{
              marginBottom: "24px",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "12px",
                color: "#9e9e9e",
                fontFamily: FONT_STACK,
                marginBottom: "4px",
              }}
            >
              Número de CUIL
            </p>
            <p
              style={{
                margin: 0,
                fontSize: "16px",
                fontWeight: 600,
                color: "#333",
                fontFamily: FONT_STACK,
              }}
            >
              {a}
            </p>
          </div>
          <button
            style={{
              width: "100%",
              background: "#362FC1",
              color: "#fff",
              border: "none",
              borderRadius: "25px",
              padding: "14px",
              fontSize: "15px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: FONT_STACK,
              marginBottom: "16px",
            }}
          >
            Descargar constancia de CUIL
          </button>
          <p
            style={{
              margin: 0,
              fontSize: "12px",
              color: "#9e9e9e",
              fontFamily: FONT_STACK,
              textAlign: "center",
            }}
          >
            {"Datos suministrados por "}
            <span
              style={{
                color: "#362FC1",
                fontWeight: 600,
              }}
            >
              ANSES
            </span>
          </p>
        </div>
      </div>
      <BottomNav activeTab="home" />
    </div>
  );
}
export function VehiculosScreen() {
  let { setView: e } = useSession();
  return (
    <div
      className="app-screen"
      style={{
        backgroundColor: "#f0f0f0",
      }}
    >
      <header
        style={{
          background: "#362FC1",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "55px 16px 16px",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <button
          onClick={() => e("home")}
          style={{
            background: "none",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            position: "absolute",
            left: "16px",
            top: "55px",
          }}
        >
          <ArrowLeft size={24} />
        </button>
        <span
          style={{
            color: "#fff",
            fontSize: "17px",
            fontWeight: 600,
            fontFamily: FONT_STACK,
          }}
        >
          Vehículos
        </span>
      </header>
      <div
        style={{
          padding: "16px 12px",
        }}
      >
        <div
          style={{
            background: "#e3f2fd",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "12px",
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              background: "#362FC1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Car size={20} color="#fff" />
          </div>
          <p
            style={{
              margin: 0,
              fontSize: "13px",
              color: "#333",
              fontFamily: FONT_STACK,
              lineHeight: 1.5,
            }}
          >
            Si viajas al exterior y no contás con cédula física y/o patente, comunicate con la DNRPA para
            asesorarte.
          </p>
        </div>
        <div
          style={{
            background: "#fff",
            borderRadius: "12px",
            padding: "24px 20px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <h3
            style={{
              margin: "0 0 8px",
              fontSize: "18px",
              fontWeight: 700,
              color: "#212121",
              fontFamily: FONT_STACK,
            }}
          >
            Agregá servicios
          </h3>
          <p
            style={{
              margin: "0 0 20px",
              fontSize: "14px",
              color: "#757575",
              fontFamily: FONT_STACK,
              lineHeight: 1.5,
            }}
          >
            Asociá servicios para ver tu licencia de conducir y las cédulas de vehículos asociados a tu DNI.
          </p>
          <button
            onClick={() => e("home")}
            style={{
              width: "100%",
              background: "#362FC1",
              color: "#fff",
              border: "none",
              borderRadius: "25px",
              padding: "14px",
              fontSize: "15px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: FONT_STACK,
            }}
          >
            Agregar servicios
          </button>
        </div>
      </div>
      <BottomNav activeTab="home" />
    </div>
  );
}
