import { useCallback, useEffect, useRef, useState } from 'react';
import pdf417 from '../lib/pdf417.js';

const dniOverlayStyles: any = {
  dni: { bottom: 10, left: 20, fontSize: 21 },
  regularText: {
    bottom: 205,
    left: 130,
    fontSize: 9,
    fontSizeField: 13,
    verticalSpacing: 13,
    verticalAddUpForField: 4,
  },
  backRegularText: {
    bottom: 200,
    left: 20,
    fontSize: 10,
    fontSizeField: 14,
    verticalSpacing: 13,
  },
  dniPhoto: {
    numberOfChildren: 6,
    height: 101,
    width: 80,
    left: 35,
    bottom: 60,
    gap: 0,
  },
  signPhoto: {
    numberOfChildren: 7,
    height: 33,
    width: 58,
    left: 300,
    bottom: 80,
  },
  address: {
    numberOfChildren: 1,
    height: 8,
    gap: 1.2,
    bottom: 215,
    left: 65,
    hasSpaces: true,
    spaceWidth: 2,
  },
  idarg: { bottom: 15, left: 20, fontSize: 16 },
  pdf417: {
    numberOfChildren: 8,
    height: 101,
    width: 140,
    left: 225,
    bottom: 2,
    gap: 0,
  },
};

const FRONT_OLD = '/static/media/arg_front_bg.8833d912b84f092f9c44.webp';
const BACK_OLD = '/static/media/arg_back_bg.6b527f30f69baeb2423b.webp';
const FRONT_NEW = '/static/media/arg_front_new_bg.30d2a48090fe32f461a3.webp';
const BACK_NEW = '/static/media/arg_back_new_bg.16450cca04ef34d549e4.webp';

function fmtDate(date: any) {
  if (!date) return [];
  const dateObj = new Date(date);
  const parts = (
    dateObj.toLocaleString('default', { day: '2-digit' }) +
    ' ' +
    dateObj.toLocaleString('es-AR', { month: 'short' }).toUpperCase() +
    '/ ' +
    dateObj.toLocaleString('en-US', { month: 'short' }).toUpperCase() +
    ' ' +
    dateObj.toLocaleString('default', { year: 'numeric' })
  )
    .split('')
    .map((char) => (isNaN(parseInt(char)) ? char : parseInt(char)));
  parts.forEach((char, idx) => '.' === char && parts.splice(idx, 1));
  return parts.join('');
}

export default function DNIPhotoCard({
  data: dniData,
  stopLoading,
  repositionedData,
  showBanner,
}: {
  data: any;
  stopLoading?: () => void;
  repositionedData: any;
  showBanner?: any;
}) {
  const [cardData, setCardData] = useState<any>({
    name: [],
    surname: [],
    address: '',
    idarg: [],
    dni: [],
    photoUrl: '',
    signUrl: '',
    birth: [],
    dniIssueDate: [],
    dniExpirationDate: [],
    nroTramite: '',
    sex: '',
    oldDniBg: false,
  });
  const [overlayStyles, setOverlayStyles] = useState<any>(dniOverlayStyles);
  const frontContainerRef = useRef<HTMLDivElement>(null);
  const flipContainerRef = useRef<HTMLDivElement>(null);
  const pdf417CanvasRef = useRef<HTMLCanvasElement>(null);
  const backContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startTouchXRef = useRef(0);
  const startAngleRef = useRef(0);
  const currentAngleRef = useRef(0);
  const isFirstAddressUpdateRef = useRef(true);
  const [frontImageSrc, setFrontImageSrc] = useState<string | null>(null);
  const [backImageSrc, setBackImageSrc] = useState<string | null>(null);
  const cardDataRef = useRef(cardData);
  cardDataRef.current = cardData;

  const applyOverlayStyles = (element: HTMLElement | null, styles: any) => {
    if (!element) return;
    const children = Array.from(element.children) as HTMLElement[];
    const containerWidth = element.clientWidth;
    const toPixels = (val: number) =>
      (containerWidth / 100) * (Math.trunc(((100 * val) / 370) * 1e3) / 1e3);
    children.forEach((child: any) => {
      const textTypeAttr = child.getAttribute('texttype');
      if (null !== textTypeAttr) {
        const style = { ...styles[textTypeAttr] };
        if ('idarg' === textTypeAttr && cardData.oldDniBg) style.bottom += 8;
        if ('dniPhoto' === textTypeAttr && cardData.oldDniBg) {
          style.bottom += 6;
          style.left += 5;
        }
        const isFieldAttr = child.getAttribute('isfield');
        const horizSpacingAttr = child.getAttribute('horizspacing');
        const useTopAttr = child.getAttribute('usetop');
        child.style.display = 'block';
        const bottomPx = toPixels(style.bottom);
        let verticalOffset = 0;
        if ('regularText' === textTypeAttr) {
          const verticalAddUp = (isFieldAttr && style.verticalAddUpForField) || 0;
          const orderText = child.getAttribute('ordertext');
          verticalOffset = parseInt(orderText) * toPixels(style.verticalSpacing) + toPixels(verticalAddUp);
        }
        if (useTopAttr) child.style.top = toPixels(222) - bottomPx - verticalOffset + 'px';
        else child.style.bottom = bottomPx - verticalOffset + 'px';
        const leftPx = toPixels(style.left);
        let horizontalOffset = 0;
        if (horizSpacingAttr) horizontalOffset = toPixels(parseInt(horizSpacingAttr));
        child.style.left = leftPx + horizontalOffset + 'px';
        if (style.fontSize) {
          const effectiveFontSize = isFieldAttr ? style.fontSizeField : style.fontSize;
          child.style.fontSize = toPixels(effectiveFontSize) + 'px';
        }
        if (style.width) child.style.width = toPixels(style.width) + 'px';
        const childImages = child.querySelectorAll('img');
        if (childImages.length > 0) {
          if ('DNI_photoUrl' === childImages[0].alt && style.height) {
            const heightPx = toPixels(style.height);
            child.style.height = heightPx + 'px';
          }
        }
      }
    });
  };

  const applyToBothContainers = (styles: any) => {
    applyOverlayStyles(frontContainerRef.current, styles);
    applyOverlayStyles(backContainerRef.current, styles);
  };

  const drawPdf417 = () => {
    const pdfData: any = {};
    Object.keys(dniData || {}).forEach((key) => {
      const value =
        dniData[key]?.value === '' || dniData[key]?.value !== undefined
          ? dniData[key].value
          : dniData[key];
      pdfData[key] = value;
    });
    pdfData.birth = pdfData.birth || '';
    pdfData.dniIssueDate = pdfData.dniIssueDate || '';
    pdfData.dniExpirationDate = pdfData.dniExpirationDate || '';
    pdfData.nroTramite = pdfData.nroTramite || '';
    pdfData.surname = pdfData.surname || '';
    pdfData.name = pdfData.name || '';
    pdfData.sex = pdfData.sex || '';
    pdfData.dni = pdfData.dni || '';
    let birthParts = pdfData.birth.split('/');
    birthParts = `${birthParts[1] || ''}/${birthParts[0] || ''}/${birthParts[2] || ''}`;
    let issueParts = pdfData.dniIssueDate.split('/');
    issueParts = `${issueParts[1] || ''}/${issueParts[0] || ''}/${issueParts[2] || ''}`;
    const pdf417String = `${pdfData.nroTramite.slice(0, -4)}@${pdfData.surname}@${pdfData.name}@${pdfData.sex.split('')[0]}@${pdfData.dni}@A@${birthParts}@${issueParts}`;
    const canvas = pdf417CanvasRef.current;
    if (canvas) pdf417.draw(pdf417String, canvas, 4);
  };

  const flipCard = (angle: any = null) => {
    const isNumber = 'number' === typeof angle;
    if (!isDraggingRef.current && !isNumber) return;
    isDraggingRef.current = false;
    const targetAngle =
      isNumber
        ? angle
        : 0 === startAngleRef.current && currentAngleRef.current > 45
          ? 180
          : 180 === startAngleRef.current && currentAngleRef.current < 135
            ? 0
            : startAngleRef.current;
    currentAngleRef.current = targetAngle;
    const duration = isNumber ? 0.5 : 0.3;
    if (flipContainerRef.current) {
      flipContainerRef.current.style.transition = `transform ${duration}s ease-out`;
      flipContainerRef.current.style.transform = `rotateY(${targetAngle}deg)`;
    }
  };

  const onTouchMove = useCallback((clientX: any) => {
    if (!isDraggingRef.current) return;
    const deltaX = clientX - startTouchXRef.current;
    let newAngle = startAngleRef.current - 0.8 * deltaX;
    newAngle = Math.max(0, Math.min(180, newAngle));
    currentAngleRef.current = newAngle;
    if (flipContainerRef.current)
      flipContainerRef.current.style.transform = `rotateY(${newAngle}deg)`;
  }, []);

  const handleTouchMove = useCallback((event: any) => {
    onTouchMove(event.touches[0].clientX);
    event.preventDefault();
  }, [onTouchMove]);

  const processDniData = () => {
    const processed = ((rawData: any) => {
      if (!rawData) return cardData;
      const result: any = {};
      Object.keys(rawData).forEach((key) => {
        let rawValue =
          rawData[key]?.value === '' || rawData[key]?.value !== undefined
            ? rawData[key].value
            : rawData[key];
        switch (key) {
          case 'name': {
            const words = rawValue.split(' ')?.map((word: string) => {
              const chars = word.split('');
              chars[0] = chars[0]?.toUpperCase();
              return chars.join('');
            });
            result[key] = words?.join(' ');
            break;
          }
          case 'address': {
            const words = rawValue.split(' ')?.map((word: string) => {
              const chars = word.toUpperCase().split('');
              chars[0] = chars[0]?.toUpperCase();
              return chars.join('');
            });
            const joinedText = words?.join(' ');
            if (
              isFirstAddressUpdateRef.current ||
              cardData.address === joinedText ||
              ('' === cardData.address && 0 !== currentAngleRef.current)
            ) {
              if ('' !== cardData.address && 180 === currentAngleRef.current) flipCard(0);
            } else {
              flipCard(180);
            }
            isFirstAddressUpdateRef.current = false;
            result[key] = joinedText;
            break;
          }
          case 'idarg': {
            const words = rawValue.split(' ')?.map((word: string) => {
              const chars = word.toUpperCase().split('');
              chars[0] = chars[0]?.toUpperCase();
              return chars.join('');
            });
            result[key] = words?.join(' ');
            break;
          }
          case 'surname': {
            const words = rawValue.split(' ')?.map((word: string) => {
              const chars = word.split('');
              chars[0] = chars[0]?.toUpperCase();
              return chars.join('');
            });
            result[key] = words?.join(' ');
            break;
          }
          case 'dni': {
            rawValue = rawValue.split('').slice(0, 8).join('');
            const dniChars = rawValue.split('');
            if (dniChars.length > 2) {
              dniChars.splice(2, 0, '.');
              if (dniChars.length > 5) dniChars.splice(6, 0, '.');
            }
            result[key] = dniChars.join('');
            break;
          }
          case 'birth':
          case 'dniIssueDate':
          case 'dniExpirationDate':
            result[key] = fmtDate(rawValue);
            break;
          case 'nroTramite':
          case 'photoUrl':
          case 'signUrl':
          case 'oldDniBg':
            result[key] = rawValue;
            break;
          case 'sex':
            result[key] = rawValue.split('')[0];
            break;
        }
      });
      drawPdf417();
      return result;
    })(dniData);
    setCardData(processed);
  };

  useEffect(() => {
    processDniData();
  }, [dniData]);

  useEffect(() => {
    applyToBothContainers(overlayStyles);
    if (cardData.oldDniBg) {
      setFrontImageSrc(FRONT_OLD);
      setBackImageSrc(BACK_OLD);
    } else {
      setFrontImageSrc(FRONT_NEW);
      setBackImageSrc(BACK_NEW);
    }
  }, [cardData]);

  useEffect(() => {
    const adjustedStyles: any = {};
    Object.keys(overlayStyles).forEach((styleKey) => {
      const baseStyle = dniOverlayStyles[styleKey];
      adjustedStyles[styleKey] = {
        ...baseStyle,
        bottom: baseStyle.bottom + repositionedData.bottom,
        left: baseStyle.left + repositionedData.left,
      };
    });
    setOverlayStyles(adjustedStyles);
    applyToBothContainers(adjustedStyles);
    const onResize = () => {
      applyToBothContainers(adjustedStyles);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
    };
  }, [repositionedData]);

  useEffect(() => {
    const flipElement = flipContainerRef.current;
    if (!flipElement) return;
    flipElement.addEventListener('touchmove', handleTouchMove, { passive: false });
    return () => {
      flipElement.removeEventListener('touchmove', handleTouchMove);
    };
  }, [handleTouchMove]);

  const attrs = (obj: Record<string, any>) => obj as any;

  return (
    <div style={{ perspective: '1000px' }}>
      <div
        className="DNI_content1"
        ref={flipContainerRef}
        onTouchStart={(event: any) => {
          const startX = event.touches[0].clientX;
          isDraggingRef.current = true;
          startTouchXRef.current = startX;
          startAngleRef.current = currentAngleRef.current;
          if (flipContainerRef.current) flipContainerRef.current.style.transition = 'none';
        }}
        onTouchEnd={() => flipCard()}
      >
        {true === showBanner && <div className="DNI_contentBanner" />}
        <div className="DNI_imgs" ref={frontContainerRef}>
          <img className="DNI_IMG" src={frontImageSrc || undefined} alt="dni_img" />
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', ordertext: '13', horizspacing: '-110' })}>
            <span className="DNI_text">Documento / Document</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'dni' })}>
            <span style={{ fontWeight: 600, letterSpacing: '-0.5px' }} className="DNI_text">{cardData.dni}</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', ordertext: '1' })}>
            <span className="DNI_text">Apellido / Surname</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', isfield: 'true', ordertext: '2' })}>
            <span className="DNI_text">{cardData.surname}</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', ordertext: '3' })}>
            <span className="DNI_text">Nombre / Name</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', isfield: 'true', ordertext: '4' })}>
            <span className="DNI_text">{cardData.name}</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', ordertext: '5' })}>
            <span className="DNI_text">Sexo / Sex</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', isfield: 'true', ordertext: '6' })}>
            <span className="DNI_text">{cardData.sex}</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', horizspacing: '60', ordertext: '5' })}>
            <span className="DNI_text">Nacionalidad/ Nacionality</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', horizspacing: '60', isfield: 'true', ordertext: '6' })}>
            <span className="DNI_text">ARGENTINA</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', horizspacing: '180', ordertext: '5' })}>
            <span className="DNI_text">Ejemplar</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', isfield: 'true', horizspacing: '180', ordertext: '6' })}>
            <span className="DNI_text">A</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', ordertext: '7' })}>
            <span className="DNI_text">Fecha de nacimiento/ Date of birth</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', isfield: 'true', ordertext: '8' })}>
            <span className="DNI_text">{cardData.birth}</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', ordertext: '9' })}>
            <span className="DNI_text">Fecha de emisión / Date of issue</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', isfield: 'true', ordertext: '10' })}>
            <span className="DNI_text">{cardData.dniIssueDate}</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', ordertext: '11', horizspacing: '140' })}>
            <span style={{ textAlign: 'right', display: 'block' }} className="DNI_text">FIRMA IDENTIFICAD SIGNATURE</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', ordertext: '11' })}>
            <span className="DNI_text">Fecha de vencimiento / Date of expiry</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', isfield: 'true', ordertext: '12' })}>
            <span className="DNI_text">{cardData.dniExpirationDate}</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', ordertext: '13' })}>
            <span className="DNI_text">Tramite No/ Of. ident.</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', isfield: 'true', ordertext: '14' })}>
            <span className="DNI_text">{cardData.nroTramite?.slice(0, -4)}</span>
          </div>
          <div className="DNI_content1Letters" {...attrs({ texttype: 'regularText', isfield: 'true', ordertext: '15' })}>
            <span className="DNI_text">{cardData.nroTramite?.slice(-4)}</span>
          </div>
          <div className="DNI_profilePhoto" {...attrs({ texttype: 'dniPhoto' })}>
            <img
              alt="DNI_photoUrl"
              src={cardData.photoUrl}
              style={{ visibility: ('' + (cardData.photoUrl ? 'visible' : 'hidden')) as any }}
              onLoad={stopLoading && stopLoading}
            />
          </div>
          <div className="DNI_profilePhoto" {...attrs({ texttype: 'signPhoto' })}>
            <img
              alt="DNI_signature"
              src={cardData.signUrl}
              style={{ visibility: ('' + (cardData.signUrl ? 'visible' : 'hidden')) as any }}
            />
          </div>
          <div className="DNI_profilePhoto" {...attrs({ texttype: 'pdf417' })}>
            <canvas ref={pdf417CanvasRef} style={{ width: '100%' }} />
          </div>
        </div>
        <div className="DNI_back" ref={backContainerRef}>
          <img src={backImageSrc || undefined} alt="back dni" />
          <div className="DNI_content1Letters" {...attrs({ texttype: 'backRegularText', usetop: 'true', isfield: 'true', ordertext: '1' })}>
            <span className="DNI_text" style={{ display: 'inline-block', transform: 'scale(0.8)', marginLeft: '-6px' }}>DOMICILIO</span>
            <span className="DNI_text">{cardData.address}</span>
          </div>
          <div
            className={`DNI_content1Letters DNI_IdargContainer ${cardData.oldDniBg ? 'DNI_OldIdarg' : ''}`}
            {...attrs({ texttype: 'idarg' })}
          >
            {cardData.idarg.split && cardData.idarg.split('/').map((part: string, index: number) => (
              <div key={`IDARG_${index}`}>
                {part.split('').map((char: string, charIndex: number) => (
                  <span className="DNI_text" key={`IDARG_LETTER_${index}${charIndex}`}>{char}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
