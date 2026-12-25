import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchApi } from '../api.js';
import { useAppContext, useAppStore } from '../state.js';
import { NavButton, PageHeader, PageWrapper } from '../components/ui.js';
import DNIPhotoCard from '../components/DNIPhotoCard.js';
import {
  HA, JA, addYearsToDate, BirthDateField, FormField, PhotoUploadField, SignatureField, TextInput,
} from '../components/forms.js';

const randomIssueDate = (() => {
  const start = new Date('2020-01-01').getTime();
  const end = new Date('2023-12-31').getTime();
  const randomTimestamp = Math.floor(Math.random() * (end - start + 1)) + start;
  return new Date(randomTimestamp);
})();

export default function Register() {
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState<any>({
    name: { value: '', valid: false },
    surname: { value: '', valid: false },
    dni: { value: '', valid: false },
    birth: { value: '1/1/2007', valid: true },
    sex: { value: '', valid: false },
    signUrl: { value: '', valid: false },
    address: { value: '', valid: false },
    nroTramite: { value: '006' + Math.floor(1e11 + 9e11 * Math.random()).toString(), valid: true },
    dniIssueDate: { value: HA(randomIssueDate), valid: true },
    dniExpirationDate: { value: HA(addYearsToDate(randomIssueDate, 15)), valid: true },
    idarg: { value: 'Waiting for data...', valid: true },
    photoUrl: { value: '', valid: false },
    cuit: { value: '', valid: false },
    password: { value: '', valid: false },
    confirmPassword: { value: '', valid: false },
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isDisabled, setIsDisabled] = useState(true);
  const photoContainerRef = useRef<HTMLDivElement>(null);
  const headerContainerRef = useRef<HTMLDivElement>(null);
  const { fetchConfigData: h, updateUserData: g, setUserId: v } = useAppStore();
  const { showDialog: m } = useAppContext();

  const updateFormStateHandler = (data: any, updateIdarg?: boolean) => {
    if (updateIdarg) data.idarg = { value: JA(data), valid: true };
    setFormData(data);
  };

  useEffect(() => {
    const allValid = Object.values(formData).every((field: any) => field.valid);
    setIsDisabled(!allValid);
  }, [formData]);

  return (
    <PageWrapper>
      <div>
        <div className="Register2_headerDNIContainer">
          <div ref={headerContainerRef} style={{ zIndex: 10 }}>
            <PageHeader title="Registro" isInternal />
          </div>
          <div className="PhotoDNI_stickyContainer" ref={photoContainerRef}>
            <DNIPhotoCard data={formData} repositionedData={{ bottom: 0, left: 0 }} />
          </div>
        </div>
        <div className="Register2_container" ref={headerContainerRef}>
          <form
            className="authForm"
            onSubmit={async (event: any) => {
              event.preventDefault();
              if (!Object.values(formData).every((field: any) => true === field.valid)) {
                m('Completa todos los datos correctamente antes de registrarte.');
                return;
              }
              let signKey: string;
              let photoKey: string;
              setIsLoading(true);
              document.body.style.overflow = 'hidden';
              sessionStorage.setItem('registerLoading', 'true');
              try {
                signKey = (await fetchApi('upload/base64', {
                  method: 'POST', headers: { 'Content-Type': 'application/json' },
                }, { data: formData.signUrl.value }, false)).key;
                photoKey = (await fetchApi('upload/base64', {
                  method: 'POST', headers: { 'Content-Type': 'application/json' },
                }, { data: formData.photoUrl.value }, false)).key;
              } catch (err: any) {
                setIsLoading(false);
                document.body.style.overflow = 'auto';
                sessionStorage.removeItem('registerLoading');
                console.error(err);
                if (err.message) m(err.message);
                return;
              }
              fetchApi('auth/signup', { method: 'POST' }, {
                cuit: formData.cuit.value.toLowerCase(),
                password: formData.password.value,
                name: formData.name.value.trim(),
                surname: formData.surname.value.trim(),
                dni: formData.dni.value,
                birth: formData.birth.value,
                sex: formData.sex.value,
                photoKey,
                signKey,
                address: formData.address.value.trim(),
                idarg: formData.idarg.value,
                dniIssueDate: formData.dniIssueDate.value,
                dniExpirationDate: formData.dniExpirationDate.value,
                nroTramite: formData.nroTramite.value,
              })
                .then(async (res: any) => {
                  v(res.data.id);
                  g(res.data);
                  await h();
                  sessionStorage.setItem('needsPopup', 'true');
                  navigate('/');
                  setIsLoading(false);
                  document.body.style.overflow = 'auto';
                  sessionStorage.removeItem('registerLoading');
                })
                .catch((err: any) => {
                  console.error(err);
                  m(err.message);
                  setIsLoading(false);
                  document.body.style.overflow = 'auto';
                  sessionStorage.removeItem('registerLoading');
                });
            }}
            ref={formRef}
          >
            <h2 className="registerForm_title">Completa tus datos</h2>
            <TextInput placeholder="Nombre" updateFormState={updateFormStateHandler} inputData={formData} name="name" />
            <TextInput placeholder="Apellido" updateFormState={updateFormStateHandler} inputData={formData} name="surname" />
            <TextInput placeholder="DNI" updateFormState={updateFormStateHandler} inputData={formData} name="dni" />
            <TextInput placeholder="Domicilio" updateFormState={updateFormStateHandler} inputData={formData} name="address" />
            <BirthDateField placeholder="Nacimiento" name="birth" updateFormState={updateFormStateHandler} inputData={formData} checkAge />
            <BirthDateField placeholder="Fecha de emisión" name="dniIssueDate" updateFormState={updateFormStateHandler} inputData={formData} />
            <FormField
              placeholder="Sexo"
              name="sex"
              updateFormState={updateFormStateHandler}
              inputData={formData}
              options={[
                { value: 'Masculino', label: 'Masculino' },
                { value: 'Femenino', label: 'Femenino' },
              ]}
            />
            <SignatureField inputData={formData} updateFormState={updateFormStateHandler} />
            <PhotoUploadField inputData={formData} updateFormState={updateFormStateHandler} setLoading={setIsLoading} />
            <TextInput placeholder="CUIL (11 dígitos)" updateFormState={updateFormStateHandler} inputData={formData} name="cuit" />
            <TextInput placeholder="Contraseña (mínimo 5 caracteres)" updateFormState={updateFormStateHandler} inputData={formData} name="password" />
            <TextInput placeholder="Confirmar contraseña" updateFormState={updateFormStateHandler} inputData={formData} name="confirmPassword" />
            <NavButton
              type="submit"
              disabled={isDisabled}
              style={{ margin: '20px auto' }}
              pulseBorder={false}
              bottomWarning
            >Registrarse</NavButton>
          </form>
        </div>
      </div>
      {isLoading && (
        <div className="loadingPanelContainer">
          <div className="spinner spinner-large" />
        </div>
      )}
    </PageWrapper>
  );
}
