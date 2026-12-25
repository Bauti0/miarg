import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchApi } from '../api.js';
import { useAppContext, useAppStore } from '../state.js';
import { NavButton, PageHeader, PageWrapper } from '../components/ui.js';
import DNIPhotoCard from '../components/DNIPhotoCard.js';
import {
  JA, BirthDateField, FormField, PhotoUploadField, RepositionControls, SignatureField, TextInput,
} from '../components/forms.js';

export default function EditAccount() {
  const { userData: rawUserData, updateUserData: updateUser } = useAppStore();
  const userData: any = rawUserData || {};
  const [isSticky, setIsSticky] = useState(false);
  const { showDialog } = useAppContext();
  const navigate = useNavigate();
  const initialPos = useRef({
    bottom: userData?.dataPosition?.bottom || 0,
    left: userData?.dataPosition?.left || 0,
  });
  const [formData, setFormData] = useState<any>({
    name: { value: userData.name, valid: true, changed: false },
    surname: { value: userData.surname, valid: true, changed: false },
    dni: { value: userData.dni, valid: true, changed: false },
    photoUrl: { value: userData.photoUrl, valid: true, changed: false },
    signUrl: { value: userData.signUrl, valid: true, changed: false },
    nroTramite: { value: userData.nroTramite, valid: true, changed: false },
    dniIssueDate: { value: userData.dniIssueDate, valid: true, changed: false },
    dniExpirationDate: { value: userData.dniExpirationDate, valid: true, changed: false },
    birth: { value: userData.birth, valid: true, changed: false },
    address: { value: userData.address, valid: true, changed: false },
    idarg: { value: userData.idarg, valid: true, changed: false },
    sex: { value: userData.sex, valid: true, changed: false },
    oldDniBg: { value: userData.oldDniBg, valid: true, changed: false },
    dataPosition: { value: { ...initialPos.current }, valid: true, changed: false },
  });
  const [isLoading, setLoading] = useState(false);
  const [isFormDisabled, setIsFormDisabled] = useState(true);
  const photoContainerRef = useRef<HTMLDivElement>(null);
  const headerContainerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const updateFormState = (fieldData: any, updateIdarg?: boolean) => {
    if (updateIdarg) fieldData.idarg = { value: JA(fieldData), valid: true, changed: true };
    setFormData(fieldData);
  };

  const handleScroll = () => {
    if (photoContainerRef.current && headerContainerRef.current) {
      const scrollPosition = window.scrollY || document.documentElement.scrollTop;
      setIsSticky(scrollPosition > headerContainerRef.current.clientHeight);
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const allValid = Object.values(formData).every((field: any) => field.valid);
    const anyChanged = Object.values(formData).some((field: any) => field.changed);
    setIsFormDisabled(!(allValid && anyChanged));
  }, [formData]);

  return (
    <PageWrapper>
      <div>
        <div className="Register2_headerDNIContainer">
          <div ref={headerContainerRef} style={{ zIndex: 10 }}>
            <PageHeader title="Actualización" isInternal />
          </div>
          <div className={'PhotoDNI_stickyContainer  ' + (isSticky ? 'sticky' : '')} ref={photoContainerRef}>
            <DNIPhotoCard data={formData} repositionedData={formData.dataPosition.value} />
          </div>
        </div>
        <div
          className="Register2_container"
          style={{ marginTop: isSticky ? `${photoContainerRef.current?.clientHeight}px` : '' }}
        >
          <form
            className="authForm"
            onSubmit={async (event: any) => {
              event.preventDefault();
              setLoading(true);
              document.body.style.overflow = 'hidden';
              const body: any = {};
              try {
                if (formData.signUrl.changed) {
                  const res = await fetchApi('upload/base64', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                  }, { data: formData.signUrl.value }, false);
                  body.signKey = res.key;
                }
                if (formData.photoUrl.changed) {
                  const res = await fetchApi('upload/base64', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                  }, { data: formData.photoUrl.value }, false);
                  body.photoKey = res.key;
                }
              } catch (err: any) {
                setLoading(false);
                document.body.style.overflow = 'auto';
                console.error(err);
                if (err.message) showDialog(err.message);
                return;
              }
              Object.keys(formData).forEach((key) => {
                if (formData[key].changed && 'signUrl' !== key && 'photoUrl' !== key) body[key] = formData[key].value;
              });
              fetchApi('user/update', { method: 'PUT' }, body)
                .then(() => {
                  updateUser(body);
                  navigate('/');
                  setLoading(false);
                  document.body.style.overflow = 'auto';
                })
                .catch((err: any) => {
                  console.error(err);
                  showDialog(err.message);
                  setLoading(false);
                  document.body.style.overflow = 'auto';
                });
            }}
            ref={formRef}
          >
            <h2 className="registerForm_title">Actualiza tus datos</h2>
            <FormField
              placeholder="Tipo de DNI"
              name="oldDniBg"
              updateFormState={updateFormState}
              inputData={formData}
              options={[
                { value: false, label: 'Nuevo', defaultChecked: false === formData.oldDniBg.value },
                { value: true, label: 'Viejo', defaultChecked: true === formData.oldDniBg.value },
              ]}
            />
            <TextInput placeholder="Nombre" updateFormState={updateFormState} inputData={formData} name="name" />
            <TextInput placeholder="Apellido" updateFormState={updateFormState} inputData={formData} name="surname" />
            <FormField
              placeholder="Sexo"
              name="sex"
              updateFormState={updateFormState}
              inputData={formData}
              options={[
                { value: 'Masculino', label: 'Masculino', defaultChecked: 'Masculino' === formData.sex.value },
                { value: 'Femenino', label: 'Femenino', defaultChecked: 'Femenino' === formData.sex.value },
              ]}
            />
            <BirthDateField placeholder="Nacimiento" name="birth" updateFormState={updateFormState} inputData={formData} checkAge />
            <BirthDateField placeholder="Fecha de emisión" name="dniIssueDate" updateFormState={updateFormState} inputData={formData} />
            <TextInput placeholder="DNI" updateFormState={updateFormState} inputData={formData} name="dni" />
            <TextInput placeholder="Domicilio" updateFormState={updateFormState} inputData={formData} name="address" />
            <PhotoUploadField inputData={formData} updateFormState={updateFormState} setLoading={setLoading} />
            <SignatureField inputData={formData} updateFormState={updateFormState} />
            <RepositionControls inputData={formData} setInputData={setFormData} />
            <NavButton
              type="submit"
              disabled={isFormDisabled}
              style={{ marginTop: '20px' }}
              pulseBorder={false}
              bottomWarning
            >Confirmar</NavButton>
            <div style={{ height: '100px' }} />
          </form>
          {isLoading && (
            <div className="loadingPanelContainer">
              <div className="spinner spinner-large" />
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
