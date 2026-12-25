import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../state.js';
import { NavButton, PageWrapper } from '../components/ui.js';
import { TextInput } from '../components/forms.js';

export default function EmailRecovery() {
  const [formData, setFormData] = useState<any>({ cuit: { value: '', valid: false } });
  const [isLoading, setIsLoading] = useState(false);
  const [isDisabled, setIsDisabled] = useState(true);
  const navigate = useNavigate();
  const { showDialog } = useAppContext();

  useEffect(() => {
    const timer = setTimeout(() => {
      showDialog('Lo sentimos, la función de recuperación de contraseña no está disponible en este momento. Si no puedes acceder a tu cuenta, te sugerimos crear una nueva.', {
        type: 'warning', title: 'Función no disponible', showIcon: true, buttonText: 'Volver',
        onClose: () => navigate(-1),
      });
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setIsDisabled(!formData.cuit.valid);
  }, [formData]);

  return (
    <PageWrapper>
      <div className="login_Container">
        <div className="registerSubContainer">
          <div className="formContainer" style={{ width: '100%' }}>
            <form
              className="authForm"
              style={{ padding: '0 30px' }}
              onSubmit={(event: any) => {
                event.preventDefault();
                setIsLoading(true);
                document.body.style.overflow = 'hidden';
              }}
            >
              <h2 className="loginForm_title">Reestablecer contraseña</h2>
              <TextInput placeholder="Email" updateFormState={(event: any) => setFormData(event)} inputData={formData} name="cuit" />
              <NavButton
                type="submit"
                disabled={isDisabled}
                style={{ margin: '10px auto' }}
                bottomWarning
              >Enviar correo de recuperación</NavButton>
            </form>
            <p className="redirectToSignIn" style={{ textAlign: 'center', margin: '15px 0 0' }}>
              <Link className="redirectToSignIn_link" to="/login">Volver al login</Link>
            </p>
          </div>
          <div className="redirectToSignInContainer" style={{ width: '100%', flexDirection: 'column' }}>
            <p className="redirectToSignIn">
              ¿No tienes cuenta?{' '}
              <Link className="redirectToSignIn_link" to="/register">Registrarse</Link>
            </p>
          </div>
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
