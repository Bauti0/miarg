import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { fetchApi } from './api.js';

export type UserData = Record<string, any>;

export interface AppStoreValue {
  userData: UserData | null;
  userId: any;
  setUserId: (id: any) => void;
  loadingData: boolean;
  clientConfig: any;
  fetchConfigData: () => Promise<void>;
  updateUserData: (data: UserData, preventBreakingAnimation?: boolean) => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);
export function useAppStore(): AppStoreValue {
  return useContext(AppStoreContext) as AppStoreValue;
}

export function getUserStatus(user: UserData | null | undefined): any {
  return !!user && (user?.banned ? 'BANNED' : 'ACTIVATED');
}

export const taskQueue = (key: string) => `${window.location.origin}/api/download/${key}`;

export function sanitizeFormFields(obj: any) {
  for (const key in obj) {
    if (obj[key] && typeof obj[key] === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(obj[key])) {
      const parsedDate = new Date(obj[key]);
      if (!isNaN(parsedDate.getTime())) obj[key] = parsedDate;
    }
  }
}

export function normalizeKeys(obj: any) {
  sanitizeFormFields(obj);
  for (const key in obj) {
    if (obj[key] && typeof obj[key] === 'string' && key.endsWith('Key')) {
      const url = taskQueue(obj[key]);
      delete obj[key];
      obj[key.replace('Key', 'Url')] = url;
    }
  }
  return obj;
}

function randomDigits(digitCount: number) {
  if (digitCount <= 0) throw new Error('El número de cifras debe ser mayor que cero.');
  const lowerBound = Math.pow(10, digitCount - 1);
  const upperBound = Math.pow(10, digitCount) - 1;
  return Math.floor(Math.random() * (upperBound - lowerBound + 1)) + lowerBound;
}

export function formatDateRange(surnameFull: string, nameFull: string, dni: string, sex: string, birthDate: string, expiryDate: string) {
  const surname = surnameFull.split(' ')[0];
  const name = nameFull.split(' ')[0];
  const birthDateObj = new Date(birthDate);
  const expiryDateObj = new Date(expiryDate);
  const birthMonth = birthDateObj.toLocaleString('en-US', { month: '2-digit' });
  const birthDay = birthDateObj.toLocaleString('en-US', { day: '2-digit' });
  const birthYear = birthDateObj.toLocaleString('en-US', { year: '2-digit' });
  const expiryMonth = expiryDateObj.toLocaleString('en-US', { month: '2-digit' });
  const expiryDay = expiryDateObj.toLocaleString('en-US', { day: '2-digit' });
  const expiryYear = expiryDateObj.toLocaleString('en-US', { year: '2-digit' });
  return 'IDARG{dni}<{11rng}<<<<<<<<<<<<</{birthyear}{birthmonth}{birthday}{12rng}{sex}{expyear}{expmonth}{expday}{13rng}ARG<<<<<<<< {14rng}/{surname}<<{name}{last<>'
    .replace('{dni}', dni)
    .replace('{11rng}', String(randomDigits(1)))
    .replace('{birthyear}', birthYear)
    .replace('{birthmonth}', birthMonth)
    .replace('{birthday}', birthDay)
    .replace('{12rng}', String(randomDigits(1)))
    .replace('{sex}', sex.charAt(0))
    .replace('{expyear}', expiryYear)
    .replace('{expmonth}', expiryMonth)
    .replace('{expday}', expiryDay)
    .replace('{13rng}', String(randomDigits(1)))
    .replace('{14rng}', String(randomDigits(1)))
    .replace('{surname}', surname)
    .replace('{name}', name)
    .replace('{last<}', (() => {
      const pad = 26 - (surname.length + name.length);
      if (pad < 0) throw new Error('La longitud combinada de los strings es mayor a 28.');
      return '<'.repeat(pad);
    })());
}

export const buildIdarg = formatDateRange;

interface DialogState {
  isOpen: boolean;
  title: string;
  message: string;
  type: string;
  buttonText: string;
  showIcon: boolean;
  onClose?: (() => void) | null;
  preventClosing: boolean;
}
export interface AppContextValue {
  showDialog: (message: string, opts?: Partial<DialogState>) => void;
  closeDialog: () => void;
}
const DialogContext = createContext<AppContextValue | null>(null);
export function useAppContext(): AppContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error('useDialog must be used within a DialogProvider');
  return ctx;
}

function DialogView({ state, onClose }: { state: DialogState; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState('hidden');
  useEffect(() => {
    let timer: any;
    if (state.isOpen) {
      setMounted(true);
      setPhase('entering');
      timer = setTimeout(() => setPhase('visible'), 10);
    } else {
      setPhase('exiting');
      timer = setTimeout(() => {
        setMounted(false);
        setPhase('hidden');
      }, 300);
    }
    return () => clearTimeout(timer);
  }, [state.isOpen]);
  if (!mounted) return null;
  const visible = phase === 'visible';
  const icon = () => {
    if (state.type === 'error' || state.type === 'warning') {
      return (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <path d="M12 22C6.477 22 2 17.523 2 12C2 6.477 6.477 2 12 2C17.523 2 22 6.477 22 12C22 17.523 17.523 22 12 22ZM12 20C16.418 20 20 16.418 20 12C20 7.582 16.418 4 12 4C7.582 4 4 7.582 4 12C4 16.418 7.582 20 12 20ZM11 15H13V17H11V15ZM11 7H13V13H11V7Z" fill="currentColor" />
        </svg>
      );
    }
    if (state.type === 'success') {
      return (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <path d="M12 22C6.477 22 2 17.523 2 12C2 6.477 6.477 2 12 2C17.523 2 22 6.477 22 12C22 17.523 17.523 22 12 22ZM12 20C16.418 20 20 16.418 20 12C20 7.582 16.418 4 12 4C7.582 4 4 7.582 4 12C4 16.418 7.582 20 12 20ZM11.003 16L6.76 11.757L8.174 10.343L11.003 13.172L15.826 8.35L17.24 9.764L11.003 16Z" fill="currentColor" />
        </svg>
      );
    }
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
        <path d="M12 22C6.477 22 2 17.523 2 12C2 6.477 6.477 2 12 2C17.523 2 22 6.477 22 12C22 17.523 17.523 22 12 22ZM12 20C16.418 20 20 16.418 20 12C20 7.582 16.418 4 12 4C7.582 4 4 7.582 4 12C4 16.418 7.582 20 12 20ZM11 7H13V9H11V7ZM11 11H13V17H11V11Z" fill="currentColor" />
      </svg>
    );
  };
  return (
    <div className={'dialog_container ' + (visible ? 'dialog_visible' : 'dialog_hidden')}>
      <div className={`dialog_content ${visible ? 'dialog_content_visible' : 'dialog_content_hidden'} ${state.showIcon ? '' : 'dialog_content_no_icon'}`}>
        {state.showIcon && <div className={`dialog_icon dialog_icon_${state.type}`}>{icon()}</div>}
        <h3 className="dialog_title">{state.title}</h3>
        <p className="dialog_message">{state.message}</p>
        <button className="dialog_button" onClick={onClose}>{state.buttonText}</button>
      </div>
    </div>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<DialogState>({
    isOpen: false, title: '', message: '', type: 'info', buttonText: 'Entendido',
    showIcon: false, onClose: null, preventClosing: false,
  });
  const closeDialog = () => {
    if (dialog.onClose && typeof dialog.onClose === 'function') dialog.onClose();
    if (!dialog.preventClosing) setDialog((prevDialog) => ({ ...prevDialog, isOpen: false, onClose: null }));
  };
  const showDialog: AppContextValue['showDialog'] = (message, opts = {}) => {
    setDialog({
      isOpen: true,
      title: opts.title || 'Error',
      message,
      type: opts.type || 'error',
      buttonText: opts.buttonText || 'Entendido',
      showIcon: opts.showIcon || false,
      onClose: opts.onClose,
      preventClosing: opts.preventClosing || false,
    });
  };

  const [userData, setUserData] = useState<UserData | null>(null);
  const [userId, setUserId] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [clientConfig, setClientConfig] = useState<any>({ botNumber: '', prices: {} });
  const booted = useRef(false);

  const fetchConfigData = useCallback(async () => {
    const data = await fetchApi('clientconfig', { method: 'GET' });
    setClientConfig(data);
  }, []);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    if (window.location.pathname.startsWith('/auth/')) {
      setLoadingData(false);
      return;
    }
    setLoadingData(true);
    fetchApi('auth/me', { method: 'GET' })
      .then(async (res: any) => {
        const user = res?.user;
        if (!user) {
          setLoadingData(false);
          setUserId(null);
          setUserData(null);
          return;
        }
        if (user.banned) {
          setUserId(user.id);
          setUserData({ banned: true, rejectedCompUrl: taskQueue(user.rejectedCompKey), cuit: user.cuit });
        } else {
          setUserId(user.id);
          setUserData(normalizeKeys(user));
        }
        setLoadingData(false);
        await fetchConfigData();
      })
      .catch((err: any) => {
        console.error(err);
        const isNetworkError = err && ['Failed to fetch', 'Load failed', 'NetworkError'].some((knownError) => String(err).includes(knownError));
        if (isNetworkError && navigator.onLine) {
          showDialog('Parece que no tienes conexión a internet. Revisa tu red e intenta de nuevo.', {
            type: 'error', title: 'Sin conexión', buttonText: 'Entendido',
          });
        }
        setLoadingData(false);
        setUserId(null);
        setUserData(null);
      });
  }, []);


  const updateUserData = (data: UserData, preventBreakingAnimation = false) => {
    const mergedData = { ...(userData || {}), ...data, preventBreakingAnimation };
    normalizeKeys(mergedData);
    setUserData(mergedData);
    if (preventBreakingAnimation) {
      setTimeout(() => setUserData({ ...mergedData, preventBreakingAnimation: false }), 750);
    }
  };

  const store: AppStoreValue = {
    userData, userId, setUserId, loadingData, clientConfig, fetchConfigData,
    updateUserData,
  };

  return (
    <AppStoreContext.Provider value={store}>
      <DialogContext.Provider value={{ showDialog, closeDialog }}>
        {children}
        <DialogView state={dialog} onClose={closeDialog} />
      </DialogContext.Provider>
    </AppStoreContext.Provider>
  );
}
