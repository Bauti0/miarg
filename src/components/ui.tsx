import type { CSSProperties, ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getUserStatus, useAppStore } from '../state.js';

export function PageWrapper({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

interface NavButtonProps {
  children?: ReactNode;
  onClick?: (e: any) => void;
  to?: any;
  size?: 'small' | 'medium' | 'large';
  pulseBorder?: boolean;
  disabled?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  style?: CSSProperties;
  bottomWarning?: boolean;
  [key: string]: any;
}

export function NavButton({
  children, onClick, to, size = 'medium', pulseBorder = false, disabled = false,
  loading = false, type = 'button', className = '', style = {}, bottomWarning = false, ...rest
}: NavButtonProps) {
  const classes = [
    'custom-button', `custom-button--${size}`,
    bottomWarning ? 'custom-button--bottom-warning' : '',
    pulseBorder ? 'animate-pulse-border' : '',
    loading ? 'custom-button--loading' : '',
    className,
  ].filter(Boolean).join(' ');
  const props: any = { className: classes, style, disabled: disabled || loading, ...rest };
  return (
    <div className="custom-button-container">
      {to ? (
        <Link to={to} onClick={onClick} {...props}>{children}</Link>
      ) : (
        <button type={type} onClick={onClick} {...props}>{children}</button>
      )}
    </div>
  );
}

export function BackArrow() {
  return (
    <svg version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="23px" height="23px" viewBox="0 0 400.004 400.004" fill="white">
      <g>
        <path d="M382.688,182.686H59.116l77.209-77.214c6.764-6.76,6.764-17.726,0-24.485c-6.764-6.764-17.73-6.764-24.484,0L5.073,187.757c-6.764,6.76-6.764,17.727,0-24.485l106.768,106.775c3.381,3.383,7.812,5.072,12.242,5.072c4.43,0,8.861-1.689,12.242-5.072c6.764-6.76,6.764-17.726,0-24.484l-77.209-77.218h323.572c9.562,0,17.316-7.753,17.316-17.315C400.004,190.438,392.25,182.686,382.688,182.686z" />
      </g>
    </svg>
  );
}

export function DownChevron() {
  return (
    <svg version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="15px" viewBox="0 0 25.93 25.93" fill="#565656">
      <g>
        <g id="c118_triangle">
          <path d="M25.397,4.554h-2.042l-9.974,12.644c-0.101,0.124-0.256,0.197-0.416,0.197c-0.164,0-0.315-0.073-0.419-0.197L2.575,4.554H0.532c-0.206,0-0.392,0.115-0.479,0.299c-0.09,0.184-0.064,0.403,0.06,0.561l12.435,15.762c0.104,0.125,0.255,0.2,0.419,0.2c0.16,0,0.315-0.075,0.416-0.2L25.816,5.413c0.128-0.157,0.148-0.377,0.058-0.561C25.789,4.669,25.601,4.554,25.397,4.554z" />
        </g>
        <g id="Capa_1_184_" />
      </g>
    </svg>
  );
}

export function PageHeader({
  title = 'Dni Digital', onBackClick = null, isInternal = false, showBackButton = true, fallbackPath = '/',
}: {
  title?: string; onBackClick?: ((e: any) => void) | null; isInternal?: boolean;
  showBackButton?: boolean; fallbackPath?: string;
}) {
  const navigate = useNavigate();
  return (
    <>
      <header className={'Header_container ' + (isInternal ? 'Header_container--internal' : '')}>
        {showBackButton && (
          <Link
            to={fallbackPath}
            replace
            onClick={(event) => {
              if (onBackClick && typeof onBackClick === 'function') onBackClick(event);
              if (window.history.state && window.history.state.idx > 0) {
                event.preventDefault();
                navigate(-1);
              }
            }}
            className="backButton"
          >
            <BackArrow />
          </Link>
        )}
        <span className={'headerTitle ' + (isInternal ? 'headerTitle--internal' : '')}>{title}</span>
      </header>
      <div className="Header_spacer" />
    </>
  );
}

export function LoadingSpinner({ message = 'Cargando...' }: { message?: string }) {
  return (
    <div className="loading-screen">
      <div className="loading-screen__content">
        <div className="loading-screen__logo">
          <span className="loading-screen__logo-mi">mi</span>
          <span className="loading-screen__logo-argentina">Argentina</span>
        </div>
        <div style={{ margin: '20px 0' }}>
          <div className="spinner spinner-large"></div>
        </div>
        <p className="loading-screen__message">{message}</p>
      </div>
    </div>
  );
}

export function LoadingScreen({ children }: { children: ReactNode }) {
  const appStore = useAppStore();
  const location = useLocation();
  if (appStore.loadingData || (appStore.userData && '' === appStore.clientConfig.botNumber)) {
    return (
      <div className="loadingScreenContainer">
        <div className="Home_headerTitle" style={{ transform: 'scale(1.5)' }}>
          <span className="Home_headerTitleMi">mi</span>
          <span className="Home_headerTitleArg">Argentina</span>
        </div>
      </div>
    );
  }
  if (appStore.userData || appStore.loadingData) {
    if (getUserStatus(appStore.userData) === 'BANNED') {
      return location.pathname === '/banned' ? <>{children}</> : <Navigate to="/banned" />;
    }
    return <>{children}</>;
  }
  return <Navigate to="/login" state={location.state} />;
}

export function AuthGuard({ children }: { children: ReactNode }) {
  const appStore = useAppStore();
  const location = useLocation();
  const fromLocation: any = location.state && (location.state as any).from && (location.state as any).from.pathname ? (location.state as any).from : { pathname: '/' };
  if (appStore.loadingData) return <LoadingSpinner message="Verificando sesión..." />;
  if (!appStore.loadingData && appStore.userId) return <Navigate to={fromLocation.pathname} state={location.state} />;
  return <>{children}</>;
}

export function SendMessageHelp() {
  const { clientConfig, userData } = useAppStore();
  return (
    <div className="sendMessageHelp_container">
      <p className="sendMessageHelp_text" style={{ marginTop: '10px' }}>
        Si tenes alguna duda podes{' '}
        <a
          href={`https://api.whatsapp.com/send?phone=${clientConfig.botNumber}&text=Hola!%20Tengo%20una%20consulta.%20El%20mail%20de%20mi%20cuenta%20es:%20${userData?.cuit}`}
          target="_blank" rel="noopener noreferrer" className="sendMessageHelp_link"
        >enviar un mensaje</a>.
      </p>
    </div>
  );
}
