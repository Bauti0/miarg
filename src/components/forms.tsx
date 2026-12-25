import { useEffect, useRef, useState } from 'react';
import { fetchApi } from '../api.js';
import { formatDateRange, useAppContext } from '../state.js';

export function WA(dateString: string) {
  const parts = dateString.split('/');
  if (3 === parts.length) {
    const [day, month, year] = parts.map(Number);
    if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
      return `${year}-${String(day).padStart(2, '0')}-${String(month).padStart(2, '0')}`;
    }
  }
  return null;
}

export const HA = (date: Date) =>
  `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}/${date.getFullYear()}`;

export const addYearsToDate = (date: Date | string, years: number) => {
  const resultDate = new Date(date);
  resultDate.setFullYear(resultDate.getFullYear() + years);
  return resultDate;
};

export function ByteUtils(imageSrc: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = imageSrc;
    img.onload = function () {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const width = img.width;
      const imageData = ctx.getImageData(0, 0, img.width, img.height);
      const isEmptyRow = (row: number) => {
        for (let colIndex = 0; colIndex < width; ++colIndex) if (0 !== imageData.data[row * width * 4 + 4 * colIndex + 3]) return false;
        return true;
      };
      const isEmptyCol = (col: number, from: number, to: number) => {
        for (let colIndex = from; colIndex < to; ++colIndex) if (0 !== imageData.data[colIndex * width * 4 + 4 * col + 3]) return false;
        return true;
      };
      let top = 0;
      let bottom = imageData.height - 30;
      let left = 0;
      let right = imageData.width;
      while (top < bottom && isEmptyRow(top)) ++top;
      while (bottom - 1 > top && isEmptyRow(bottom - 1)) --bottom;
      while (left < right && isEmptyCol(left, top, bottom)) ++left;
      while (right - 1 > left && isEmptyCol(right - 1, top, bottom)) --right;
      const croppedData = ctx.getImageData(left, top, right - left, bottom - top, { willReadFrequently: true } as any);
      const croppedCanvas = canvas.ownerDocument.createElement('canvas');
      const croppedCtx = croppedCanvas.getContext('2d')!;
      croppedCanvas.width = croppedData.width;
      croppedCanvas.height = croppedData.height;
      croppedCtx.putImageData(croppedData, 0, 0);
      resolve(croppedCanvas.toDataURL());
    };
  });
}

export async function KA(value: any, fieldName: string, inputData: any) {
  let isValid = false;
  const newInputData = { ...inputData };
  let updateIdarg = false;
  const nameRegex = new RegExp(/^[a-zA-Z\sñáéíóúÁÉÍÓÚüÜÑ]*$/);
  switch (fieldName) {
    case 'confirmPassword':
      if (value.split('').length > 20) value = inputData[fieldName].value;
      isValid = inputData.password.value === value;
      break;
    case 'address':
      value = value.toUpperCase().trimStart();
      isValid = Boolean(value);
      break;
    case 'password':
      if (value.split('').length > 20) value = inputData[fieldName].value;
      isValid = Boolean(value.split('').length > 4 && value.split('').length < 21);
      if ('confirmPassword' in newInputData) {
        if (isValid && value === newInputData.confirmPassword.value) {
          newInputData.confirmPassword.valid = true;
        } else {
          newInputData.confirmPassword.valid = false;
        }
      }
      break;
    case 'name':
    case 'surname':
      value = value.toUpperCase().trimStart();
      isValid = Boolean(nameRegex.test(value) && value.split('').length > 2 && value.split('').length < 30);
      updateIdarg = true;
      break;
    case 'dni':
      value = value.replace(/[^0-9]/g, '').split('').slice(0, 8).join('');
      isValid = new RegExp('^[0-9]{8,8}$').test(value);
      updateIdarg = true;
      break;
    case 'phoneNumber':
      value = value.replace(/[^0-9]/g, '').split('').slice(0, 13).join('');
      isValid = new RegExp('^[0-9]{6,13}$').test(value);
      break;
    case 'monto':
      value = value.replace(/[^0-9]/g, '').split('').slice(0, 8).join('');
      isValid = new RegExp('^[0-9]{4,8}$').test(value);
      break;
    case 'cuit':
      value = value.replace(/[^0-9]/g, '').split('').slice(0, 11).join('');
      isValid = new RegExp('^[0-9]{11}$').test(value);
      break;
    case 'cuit':
      isValid = new RegExp(/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/g).test(value);
      break;
    case 'sex':
      isValid = Boolean(value);
      updateIdarg = true;
      break;
    case 'photoUrl':
      isValid = true;
      if (!value.startsWith('data:')) value = 'data:image/png;base64,' + value;
      value = await ByteUtils(value);
      break;
    case 'signUrl':
      isValid = Boolean(value);
      break;
    case 'oldDniBg':
      isValid = true;
      value = 'true' === value;
      break;
  }
  newInputData[fieldName] = { value, valid: isValid, changed: true };
  return { newInputData, updateIdarg, isValid };
}

export function JA(inputData: any) {
  if (!(inputData.dni.valid && inputData.sex.valid && inputData.surname.valid && inputData.name.valid)) return 'Waiting for data...';
  const firstSurname = inputData.surname.value.split(' ')[0];
  const firstName = inputData.name.value.split(' ')[0];
  const dniValue = inputData.dni.value;
  const sexValue = inputData.sex.value;
  const birthValue = inputData.birth.value;
  const dniExpirationDateValue = inputData.dniExpirationDate.value;
  return formatDateRange(firstSurname, firstName, dniValue, sexValue, birthValue, dniExpirationDateValue);
}

export function FormField({
  placeholder: placeholder, name: name, updateFormState: updateFormState, inputData: inputData, options: options, onChange: onChange,
}: any) {
  const handleChange = async (event: any) => {
    const { newInputData: newInputData, updateIdarg: updateIdarg } = await KA(event.target.value, event.target.name, inputData);
    updateFormState(newInputData, updateIdarg);
  };
  return (
    <div className="form-fieldContainer" style={{ paddingLeft: '3px', display: 'flex', alignItems: 'center' }}>
      <span className="registerForm_checkboxTitle">{placeholder}</span>
      {options.map((opt: any) => (
        <div className="registerForm_checkboxField" key={`${name}-${opt.value}`}>
          <input
            type="radio"
            name={name}
            className="registerForm_checkboxInput"
            value={String(opt.value)}
            onChange={onChange || handleChange}
            defaultChecked={opt.defaultChecked}
          />
          <label className="registerForm_checkboxLabel">{opt.label}</label>
        </div>
      ))}
    </div>
  );
}

export function BirthDateField({
  placeholder: placeholder, name: name, updateFormState: updateFormState, inputData: inputData, checkAge: checkAge = false,
}: any) {
  const { showDialog: showDialog } = useAppContext();
  return (
    <div className="form-fieldContainer">
      <div className="registerForm_field_birth">
        <div className="registerForm_birthTitle"><span>{placeholder}</span></div>
        <div>
          <input
            type="date"
            name={name}
            onChange={(event: any) => {
              const result = ((innerEvent: any) => {
                const value = innerEvent.target.value;
                const fieldName = innerEvent.target.name;
                if (!value || 'string' !== typeof value) return;
                const parts = value.split('-');
                if (3 !== parts.length) return;
                const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
                if (checkAge && new Date().getFullYear() - Number(parts[0]) > 21) {
                  showDialog('No se permiten edades mayores a los 21 años', {
                    title: 'Restricción de edad', buttonText: 'Entendido', type: 'error', showIcon: true,
                  });
                  innerEvent.target.value = WA(inputData[fieldName].value) || '';
                  return;
                }
                const updatedInputData = { ...inputData };
                const formattedDate = HA(date);
                updatedInputData[fieldName] = { value: formattedDate, valid: true, changed: true };
                if ('dniIssueDate' === fieldName) {
                  const expirationDate = HA(addYearsToDate(date, 15));
                  updatedInputData.dniExpirationDate = { value: expirationDate, valid: true, changed: true };
                }
                return { newInputData: updatedInputData, updateIdarg: true };
              })(event);
              if (result && result.newInputData) updateFormState(result.newInputData, result.updateIdarg);
            }}
            defaultValue={WA(inputData[name].value) || ''}
          />
        </div>
      </div>
    </div>
  );
}

export function TextInput({ placeholder: placeholder, updateFormState: updateFormState, inputData: inputData, name: name }: any) {
  const fieldConfig = ((fieldName: string) =>
    'dni' === fieldName
      ? { type: 'text', pattern: '^[0-9]{8,8}$', autoComplete: 'off', autoCapitalize: 'off', inputMode: 'numeric' }
      : 'phoneNumber' === fieldName
        ? { type: 'text', pattern: '^[0-9]{6,13}$', autoComplete: 'off', autoCapitalize: 'off', inputMode: 'numeric' }
        : 'monto' === fieldName
          ? { type: 'text', pattern: '^[0-9]{4,8}$', autoComplete: 'off', autoCapitalize: 'off', inputMode: 'numeric' }
          : 'cuit' === fieldName
            ? { type: 'text', pattern: '^[0-9]{11}$', autoComplete: 'off', autoCapitalize: 'off', inputMode: 'numeric' }
            : 'cuit' === fieldName
            ? { type: 'text', inputMode: 'cuit', pattern: '[^@]+@[^@]+.[a-zA-Z]{2,6}', autoComplete: 'cuit', autoCapitalize: 'off' }
            : 'password' === fieldName || 'confirmPassword' === fieldName
              ? { type: 'password', pattern: undefined, autoComplete: 'off', autoCapitalize: 'off' }
              : { type: 'text', pattern: undefined, autoComplete: 'off', autoCapitalize: 'characters' })(name);
  const hasValue = Boolean(inputData[name].value);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectionRef = useRef<number | null>(null);
  const focusRef = useRef(false);
  const currentValue = inputData[name].value;
  useEffect(() => {
    if (inputRef.current && null !== selectionRef.current && focusRef.current) {
      inputRef.current.setSelectionRange(selectionRef.current, selectionRef.current);
    }
  }, [currentValue]);
  return (
    <div className="form-fieldContainer">
      <div className="textFormInput-field">
        <label className={'registerForm_label ' + (hasValue ? 'registerForm_labelAnim' : '')}>
          <span className="registerForm_labelSpan">{placeholder}</span>
          <input
            ref={inputRef}
            name={name}
            className="registerForm_input"
            type={fieldConfig.type}
            autoCapitalize={fieldConfig.autoCapitalize}
            required
            autoCorrect="false"
            autoComplete={fieldConfig.autoComplete}
            inputMode={fieldConfig.inputMode as any}
            onChange={(event: any) => {
              const target = event.target;
              const label = target.labels[0];
              if (target.value.length > 0 && !label.classList.contains('registerForm_labelAnim')) label.classList.add('registerForm_labelAnim');
              else if (0 === target.value.length) label.classList.remove('registerForm_labelAnim');
              (async (innerEvent: any) => {
                selectionRef.current = innerEvent.target.selectionStart;
                focusRef.current = true;
                const { newInputData: newInputData, updateIdarg: updateIdarg, isValid: isValid } = await KA(innerEvent.target.value, innerEvent.target.name, inputData);
                updateFormState(newInputData, updateIdarg);
                if (isValid) {
                  innerEvent.target.classList.remove('registerForm_inputInvalid');
                  innerEvent.target.classList.add('registerForm_inputValid');
                } else if (innerEvent.target.classList.contains('registerForm_inputInvalid') || innerEvent.target.classList.contains('registerForm_inputValid')) {
                  innerEvent.target.classList.remove('registerForm_inputValid');
                  innerEvent.target.classList.add('registerForm_inputInvalid');
                }
              })(event);
            }}
            onFocus={(event: any) => {
              event.target.parentElement.parentElement.classList.add('textFormInput-fieldIsFocused');
              focusRef.current = true;
              if (event.target.classList.contains('registerForm_inputInvalid')) {
                if (inputData[event.target.name].valid) {
                  event.target.classList.remove('registerForm_inputInvalid');
                  event.target.classList.add('registerForm_inputValid');
                } else {
                  event.target.classList.remove('registerForm_inputValid');
                  event.target.classList.add('registerForm_inputInvalid');
                }
              }
            }}
            onBlur={(event: any) => {
              event.target.parentElement.parentElement.classList.remove('textFormInput-fieldIsFocused');
              focusRef.current = false;
              selectionRef.current = null;
              if (!event.target.classList.contains('registerForm_inputInvalid')) {
                if (inputData[event.target.name].valid) {
                  event.target.classList.remove('registerForm_inputInvalid');
                  event.target.classList.add('registerForm_inputValid');
                } else {
                  event.target.classList.remove('registerForm_inputValid');
                  event.target.classList.add('registerForm_inputInvalid');
                }
              }
            }}
            value={inputData[name].value}
            pattern={fieldConfig.pattern}
          />
        </label>
      </div>
    </div>
  );
}

export function SignatureField({ inputData: inputData, updateFormState: updateFormState }: any) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleTouch = async (event: any) => {
    const canvasElement = event.target;
    const context = canvasElement.getContext('2d');
    if ('onTouchEnd' === event._reactName) {
      context.beginPath();
      return;
    }
    const left = canvasElement.offsetLeft;
    const pageY = void 0 !== window.pageYOffset ? window.pageYOffset : (document.documentElement || document.body.parentNode || document.body).scrollTop;
    const top =
      canvasElement.offsetParent.clientHeight - canvasElement.offsetTop -
      (event.target.parentNode.parentNode.parentNode.parentNode.clientHeight - pageY) +
      event.changedTouches[0].clientY;
    const touchX = event.changedTouches[0].clientX - left;
    context.lineWidth = 1.1;
    context.lineCap = 'round';
    context.lineTo(touchX, top);
    context.stroke();
    context.beginPath();
    context.moveTo(touchX, top);
    const { newInputData: newInputData } = await KA(canvasElement.toDataURL(), 'signUrl', inputData);
    updateFormState(newInputData);
  };
  useEffect(() => {
    const canvasElement = canvasRef.current;
    const preventTouchDefault = (touchEvent: TouchEvent) => { if (touchEvent.target === canvasElement) touchEvent.preventDefault(); };
    document.body.addEventListener('touchstart', preventTouchDefault, { passive: false });
    document.body.addEventListener('touchend', preventTouchDefault, { passive: false });
    document.body.addEventListener('touchmove', preventTouchDefault, { passive: false });
    return () => {
      document.body.removeEventListener('touchstart', preventTouchDefault);
      document.body.removeEventListener('touchend', preventTouchDefault);
      document.body.removeEventListener('touchmove', preventTouchDefault);
    };
  }, []);
  return (
    <div className="registerForm_signContainer repositionControls_container">
      <h3 className="repositionControls_title">Firma</h3>
      <canvas ref={canvasRef} width="200px" height="100px" onTouchMove={handleTouch} onTouchEnd={handleTouch} />
      <button
        className="repositionControls_reset"
        type="button"
        onClick={async (event) => {
          event.preventDefault();
          const canvasElement = canvasRef.current!;
          canvasElement.getContext('2d')!.clearRect(0, 0, canvasElement.width, canvasElement.height);
          const { newInputData: newInputData } = await KA('', 'signUrl', inputData);
          updateFormState(newInputData);
        }}
      >Limpiar</button>
    </div>
  );
}

const ArrowUp = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 4L4 12H9V20H15V12H20L12 4Z" fill="white" />
  </svg>
);
const ArrowDown = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 20L20 12H15V4H9V12H4L12 20Z" fill="white" />
  </svg>
);
const ArrowLeft = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 12L12 20V15H20V9H12V4L4 12Z" fill="white" />
  </svg>
);
const ArrowRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 12L12 4V9H4V15H12V20L20 12Z" fill="white" />
  </svg>
);

export function RepositionControls({ inputData: inputData, setInputData: setInputData }: any) {
  const handlePositionChange = (event: any) => {
    const positionDelta: any = {};
    switch (event.target.name || event.currentTarget.name) {
      case 'top':
        positionDelta.bottom = inputData.dataPosition.value.bottom + 1;
        break;
      case 'left':
        positionDelta.left = inputData.dataPosition.value.left - 1;
        break;
      case 'right':
        positionDelta.left = inputData.dataPosition.value.left + 1;
        break;
      case 'bottom':
        positionDelta.bottom = inputData.dataPosition.value.bottom - 1;
    }
    const next = { ...inputData };
    next.dataPosition = {
      value: { ...inputData.dataPosition.value, ...positionDelta },
      valid: true,
      changed: true,
    };
    setInputData(next);
  };
  return (
    <div className="repositionControls_container">
      <h3 className="repositionControls_title">Reposicionar datos</h3>
      <div className="repositionControls_buttons">
        <button type="button" name="top" onClick={handlePositionChange} className="repositionControls_button repositionControls_button-top">
          <ArrowUp />
        </button>
        <div className="repositionControls_horizontal">
          <button type="button" name="left" onClick={handlePositionChange} className="repositionControls_button repositionControls_button-left">
            <ArrowLeft />
          </button>
          <button type="button" name="right" onClick={handlePositionChange} className="repositionControls_button repositionControls_button-right">
            <ArrowRight />
          </button>
        </div>
        <button type="button" name="bottom" onClick={handlePositionChange} className="repositionControls_button repositionControls_button-bottom">
          <ArrowDown />
        </button>
      </div>
      <button
        type="button"
        onClick={() => {
          const next = { ...inputData };
          next.dataPosition = { value: { bottom: 0, left: 0 }, valid: true, changed: true };
          setInputData(next);
        }}
        className="repositionControls_reset"
      >Reiniciar posición</button>
    </div>
  );
}

const cameraSvg = '/static/media/camera.8ca4c5ec77ebe55e346aca3b6be4aa18.svg';

export function PhotoUploadField({ inputData: inputData, updateFormState: updateFormState, setLoading: setLoading }: any) {
  const [hasError, setError] = useState(false);
  const originalImageRef = useRef<string | null>(null);
  const processedImageRef = useRef<string | null>(null);
  const { showDialog: showDialog } = useAppContext();
  return (
    <div>
      <div className="registerForm_fieldContainerPhoto addPhotoLabel">
        <label htmlFor="select-img">
          <img src={cameraSvg} alt="camera svg" className="registerForm_inputPhotoSVG" />
        </label>
        <input
          type="file"
          id="select-img"
          accept="image/*"
          className="registerForm_inputPhoto"
          onChange={async (event: any) => {
            setError(false);
            if (!event.target.files || 0 === event.target.files.length) return;
            const file: File = event.target.files[0];
            if (!file.type.startsWith('image/')) {
              showDialog('El archivo seleccionado no es una imagen válida.');
              event.target.value = '';
              return;
            }
            if (file.size > 10485760) {
              showDialog('La imagen supera el tamaño máximo de 10 MB.');
              event.target.value = '';
              return;
            }
            setLoading(true);
            try {
              const imageDataUrl = await ((imageFile: File) => new Promise<string>((resolve, reject) => {
                if (!imageFile) { reject(new Error('No se proporcionó ningún archivo.')); return; }
                const reader = new FileReader();
                reader.onload = function (readerEvent: any) {
                  const img = new Image();
                  img.onload = function () {
                    let width = img.width;
                    let height = img.height;
                    if (width > 500 || height > 700) {
                      const ratio = Math.min(500 / width, 700 / height);
                      width *= ratio;
                      height *= ratio;
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', 1));
                  };
                  img.onerror = function () { reject(new Error('Error al cargar la imagen para procesamiento.')); };
                  img.src = readerEvent.target.result;
                };
                reader.onerror = function () { reject(new Error('Ocurrió un error al leer el archivo.')); };
                reader.readAsDataURL(imageFile);
              }))(file);
              originalImageRef.current = imageDataUrl;
              let imgData = imageDataUrl;
              try {
                const bgRemovedImage = await (async (base64: string) => {
                  try {
                    const res = await fetchApi('removebg', { method: 'POST' }, { image_base64: base64 }, false);
                    if (res.image_base64) return res.image_base64;
                    throw new Error();
                  } catch (_) {
                    throw new Error('Ocurrió un error al eliminar fondo de imagen.');
                  }
                })(imageDataUrl);
                processedImageRef.current = bgRemovedImage;
                imgData = bgRemovedImage;
              } catch (error: any) {
                setError(true);
                showDialog(error?.message || 'Ocurrió un error al eliminar fondo de imagen.');
              }
              const { newInputData: newInputData } = await KA(imgData, 'photoUrl', inputData);
              updateFormState(newInputData);
            } catch (error: any) {
              showDialog(error?.message || 'Ocurrió un error al procesar la imagen.');
            } finally {
              setLoading(false);
              event.target.value = '';
            }
          }}
        />
      </div>
      {!hasError && true === inputData.photoUrl.valid && originalImageRef.current && (
        <FormField
          placeholder="Eliminar fondo?"
          name="bgremovalpref"
          inputData={inputData}
          options={[
            { value: 'true', label: 'Si', defaultChecked: true },
            { value: 'false', label: 'No' },
          ]}
          onChange={async (event: any) => {
            const chosen = 'true' === event.target.value ? processedImageRef.current : originalImageRef.current;
            const { newInputData: newInputData } = await KA(chosen as string, 'photoUrl', inputData);
            updateFormState(newInputData);
          }}
        />
      )}
      {hasError && (
        <div className="form-fieldContainer" style={{ paddingLeft: '3px', display: 'flex', alignItems: 'center' }}>
          <p style={{ fontSize: '16px', color: '#8e8e8e' }}>Hubo un error al eliminar el fondo de la imagen.</p>
        </div>
      )}
    </div>
  );
}
