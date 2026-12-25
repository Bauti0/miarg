import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DATA_URIS, SIDEBAR_URIS } from '../assets/uris.js';
import { useAppStore } from '../state.js';
import { NavButton, PageWrapper } from '../components/ui.js';

const homeTurnos = '/static/media/home_turnos_big_icon.fb2e5eef78600a0bb54d.jpeg';
const completeProfile = '/static/media/home_complete_profile.18a23a24b781e2e0ddff.png';
const suscServices = '/static/media/home_susc_services.0694c1be5d19c0d778fd.png';
const novedadesIcon = '/static/media/home_novedades.04f66b8de03d11fec768.png';
const iosInstallationVideo = '/static/media/ios_instalation_new_video_final.b6924ab73705824e45f2.mp4';
const androidInstallationImg = '/static/media/android_intalation.03a31dbfca7c029f06bb.webp';

const maxIdleTime = DATA_URIS[0];

function ProfileAvatar() {
  return <img src={SIDEBAR_URIS[0]} alt="miarg_profilePic" />;
}

function Sidebar({ isVisible, setVisible }: { isVisible: boolean; setVisible: (v: boolean) => void }) {
  const { userData } = useAppStore();
  const menuSections = [
    [
      { text: 'Mi perfil', icon: SIDEBAR_URIS[1] },
      { text: 'Hijos/as asociados', icon: SIDEBAR_URIS[2] },
      { text: 'Suscribir servicios', icon: SIDEBAR_URIS[3] },
    ],
    [{ text: 'Seguridad y privacidad', icon: SIDEBAR_URIS[4] }],
    [
      { text: 'Acerca de', icon: SIDEBAR_URIS[5] },
      { text: 'Términos y condiciones', icon: SIDEBAR_URIS[6] },
    ],
    [
      { text: 'Cerrar sesión', icon: SIDEBAR_URIS[7] },
      { text: 'Volver al inicio', icon: SIDEBAR_URIS[8] },
    ],
  ];
  return (
    <>
      <nav className={'sidebar-container ' + (isVisible ? 'visible' : '')}>
        <div className="sidebar-header">
          <div className="header-top">
            <button className="back-btn" onClick={() => setVisible(false)}>
              <svg version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="23px" height="23px" viewBox="0 0 400.004 400.004" fill="white">
                <g>
                  <path d="M382.688,182.686H59.116l77.209-77.214c6.764-6.76,6.764-17.726,0-24.485c-6.764-6.764-17.73-6.764-24.484,0L5.073,187.757c-6.764,6.76-6.764,17.727,0-24.485l106.768,106.775c3.381,3.383,7.812,5.072,12.242,5.072c4.43,0,8.861-1.689,12.242-5.072c6.764-6.76,6.764-17.726,0-24.484l-77.209-77.218h323.572c9.562,0,17.316-7.753,17.316-17.315C400.004,190.438,392.25,182.686,382.688,182.686z" />
                </g>
              </svg>
            </button>
            <div className="Home_headerTitle">
              <span className="Home_headerTitleMi">mi</span>
              <span className="Home_headerTitleArg">Argentina</span>
            </div>
          </div>
          <div className="profile-area">
            <div className="avatar-wrapper">
              <img src={SIDEBAR_URIS[0]} alt="Avatar" className="avatar-img" />
            </div>
            <div className="user-info">
              <span className="user-name">{userData?.name} {userData?.surname}</span>
              <span className="user-cuit">CUIL: 20-{userData?.dni}-9</span>
              <span className="valid-id">Identidad validada</span>
            </div>
          </div>
        </div>
        <div className="menu-list">
          {menuSections.map((section, sectionIndex) => (
            <div className="menu-section" key={sectionIndex}>
              {section.map((item, itemIndex) => (
                <div className="menu-item" key={itemIndex}>
                  <img src={item.icon} alt="" className="menu-icon" />
                  <span className="menu-text">{item.text}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </nav>
    </>
  );
}

function HomeDashboard() {
  const appStore = useAppStore();
  const mistramitesBtnRef = useRef<HTMLDivElement>(null);
  const userName = appStore.userData?.name || '';
  return (
    <div className="">
      <div className="Home_headerWelcoming">
        <p>
          ¡Hola,{' '}
          {userName.toLowerCase().charAt(0).toUpperCase() + userName.toLowerCase().slice(1)}!
        </p>
      </div>
      <div className="Home_inicioAnimatedContainer">
        <div className="Home_topBannerContainer">
          <div className="Home_topBannerContent">
            <div className="Home_topBannerTicket">
              <img src={homeTurnos} alt="ticket_pic" />
            </div>
            <div className="Home_topBannerBtnContainer">
              <p>No tenés turnos programados.</p>
              <button>Solicitalo acá</button>
            </div>
          </div>
        </div>
        <div className="Home_credcheck_container">
          <div>
            <p>¡Todas tus credenciales están al día!</p>
            <img src={DATA_URIS[1]} alt="credcheck icon" />
          </div>
        </div>
        <div className="Home_contentContainer">
          <div className="Home_contentBackground">
            <p className="Home_contentTitle">¿Qué necesitás hoy?</p>
            <div className="Home_content">
              <Link to="/misdocumentos" className="Home_contentBtn">
                <img src={DATA_URIS[2]} alt="misdocumentos" /><span>Documentos</span>
              </Link>
              <Link to="/misdocumentos" className="Home_contentBtn">
                <img src={DATA_URIS[3]} alt="misvehiculos" /><span>Vehículos</span>
              </Link>
              <Link to="/misdocumentos" className="Home_contentBtn">
                <img src={DATA_URIS[4]} alt="misalud" /><span>Salud</span>
              </Link>
              <Link to="/misdocumentos" className="Home_contentBtn">
                <img src={DATA_URIS[5]} alt="mitrabajo" /><span>Trabajo</span>
              </Link>
              <Link to="/misdocumentos" className="Home_contentBtn">
                <img src={DATA_URIS[6]} alt="miscobros" /><span>Cobros</span>
              </Link>
              <div className="Home_mistramitesContainer" ref={mistramitesBtnRef}>
                <Link to={appStore.userData?.disabledEdition ? '/misdocumentos' : '/editAccount'} className="Home_contentBtn">
                  <img src={maxIdleTime} alt="mistramites" /><span>Trámites</span>
                </Link>
              </div>
              <Link to="/misdocumentos" className="Home_contentBtn">
                <img src={DATA_URIS[7]} alt="mistrunos" /><span>Turnos</span>
              </Link>
              <Link to="/misdocumentos" className="Home_contentBtn">
                <img src={DATA_URIS[8]} alt="misturnos" /><span>Hijos</span>
              </Link>
            </div>
          </div>
        </div>
        <div className="Home_tipsContainer">
          <div className="Home_tipsContent completeProfile">
            <div className="Home_tipsIconContainer">
              <img src={completeProfile} alt="home complete profile" />
            </div>
            <div className="Home_tipsTextContainer">
              <p>Completá tu perfil</p>
              <p>Mantené todos tus datos actualizados</p>
            </div>
          </div>
          <div className="Home_tipsContent suscServices">
            <div className="Home_tipsIconContainer">
              <img src={suscServices} alt="home suscServices" />
            </div>
            <div className="Home_tipsTextContainer">
              <p>Suscribi servicios</p>
              <p>Elegi los servicios que querés ver en la aplicación</p>
            </div>
          </div>
        </div>
        <div className="Home_navSpacer" />
      </div>
    </div>
  );
}

function NovedadesSection({ onBackToHome }: { onBackToHome: () => void }) {
  return (
    <div className="Home_novedadesContainer">
      <div className="Home_novedadesIconContainer">
        <img src={novedadesIcon} alt="novedades_icon" />
      </div>
      <p>No hay novedades para mostrar en este momento</p>
      <NavButton onClick={onBackToHome} className="Home_novedadesBackBtn">Volver al inicio</NavButton>
    </div>
  );
}

const emergencyNumbers = [
  ['911', 'Central de emergencias nacional'],
  ['144', 'Víctimas de violencia'],
  ['107', 'Emergencias Médicas'],
  ['100', 'Bomberos'],
  ['102', 'La línea de las chicas y los chicos'],
  ['103', 'Defensa Civil'],
  ['106', 'Emergencia Náutica'],
  ['135', 'Asistencia al Suicida'],
];

function PhoneButton({ num, text }: { num: string; text: string }) {
  return (
    <div className="Home_telefonosButton">
      <p className="Home_telefonosButton_num">{num}</p>
      <hr />
      <p className="Home_telefonosButton_text">{text}</p>
      <div className="Home_telefonosButton_icon">
        <img src={DATA_URIS[9]} alt="" />
      </div>
    </div>
  );
}

function PhoneSection() {
  return (
    <div className="Home_telefonosContainer">
      {emergencyNumbers.map((emergencyNumber, index) => <PhoneButton num={emergencyNumber[0]} text={emergencyNumber[1]} key={index} />)}
      <div className="Home_navSpacer" />
    </div>
  );
}

function TinaSection() {
  return (
    <div className="tina-container">
      <h2 className="tina-title">Preguntas Frecuentes</h2>
      <div className="faq-section">
        <div className="faq-item">
          <h3 className="faq-question">¿Cómo puedo editar mis datos?</h3>
          <div className="faq-answer">
            <p>Podés editar tus datos desde el botón "Trámites" en la pantalla principal.</p>
            <div className="faq-mistramites-container">
              <img src={maxIdleTime} alt="mistramites" className="faq-image" />
              <span>Trámites</span>
            </div>
          </div>
        </div>
        <div className="faq-item">
          <h3 className="faq-question">¿Cómo instalo la página para que quede como una app?</h3>
          <div className="faq-answer">
            <div className="installation-guide">
              <div className="installation-step">
                <h4 className="step-tag">En iOS:</h4>
                <div className="faq-media-container video-container">
                  <video src={iosInstallationVideo} autoPlay loop muted playsInline className="faq-video" />
                </div>
              </div>
              <div className="installation-step">
                <h4 className="step-tag">En Android:</h4>
                <div className="faq-media-container">
                  <img src={androidInstallationImg} alt="Instrucciones de instalación para Android" className="faq-image" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const TAB_HOME = 'INICIO';
const TAB_NOVEDADES = 'NOVEDADES';
const TAB_TELEFONO = 'TELEFONO';
const TAB_TINA = 'TINA';
const homeCarouselImages = [
  [TAB_HOME, DATA_URIS[10], DATA_URIS[11], 'Inicio'],
  [TAB_NOVEDADES, DATA_URIS[12], DATA_URIS[13], 'Novedades'],
  [TAB_TELEFONO, DATA_URIS[14], DATA_URIS[15], 'Teléfonos'],
  [TAB_TINA, DATA_URIS[16], DATA_URIS[17], 'Tina'],
];

export default function HomePage() {
  const [isSidebarVisible, setIsSidebarVisible] = useState(false);
  const [currentTab, setCurrentTab] = useState(TAB_HOME);
  const navContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#3730ba');
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentTab]);
  return (
    <PageWrapper>
      <div className="Home">
        <header className="Home_headerContainer">
          <div className="Home_headerFirstContainer">
            <div className="Home_headerOps" onClick={() => setIsSidebarVisible(true)}>
              <span />
              <span />
              <span />
            </div>
            <div className="Home_headerTitle">
              <span className="Home_headerTitleMi">mi</span>
              <span className="Home_headerTitleArg">Argentina</span>
            </div>
            <div className="Home_profilePic">
              <ProfileAvatar />
            </div>
          </div>
        </header>
        <div className="Home_headerSpacer" />
        {currentTab === TAB_HOME && <HomeDashboard />}
        {currentTab === TAB_NOVEDADES && <NovedadesSection onBackToHome={() => setCurrentTab(TAB_HOME)} />}
        {currentTab === TAB_TELEFONO && <PhoneSection />}
        {currentTab === TAB_TINA && <TinaSection />}
        <div className="Home_navContainer" ref={navContainerRef}>
          {homeCarouselImages.map((carouselImage, idx) => (
            <div key={idx} onClick={() => setCurrentTab(carouselImage[0])}>
              <img src={currentTab === carouselImage[0] ? carouselImage[2] : carouselImage[1]} alt={`home ${carouselImage[3]}`} />
              <p className={currentTab === carouselImage[0] ? 'Home_navTextSelected' : ''}>{carouselImage[3]}</p>
            </div>
          ))}
        </div>
        <Sidebar isVisible={isSidebarVisible} setVisible={setIsSidebarVisible} />
      </div>
    </PageWrapper>
  );
}
