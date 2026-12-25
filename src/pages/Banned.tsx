import { useAppStore } from '../state.js';

export default function Banned() {
  const appStore = useAppStore();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '10px', marginTop: '10vh' }}>
      <h1 style={{ textAlign: 'center' }}>Su cuenta ha sido bloqueada ya que subió un comprobante trucho o repetido 🚫.</h1>
      <br />
      <h2 style={{ textAlign: 'center' }}>Ya no podrá seguir utilizando su cuenta en este dispositivo.</h2>
      <br />
      <p style={{ textAlign: 'center' }}>Si cree que esto ha sido un error, puede enviarnos las explicaciones tocando el siguiente botón.</p>
      <a
        href={`https://api.whatsapp.com/send?phone=${appStore.clientConfig.botNumber}&text=Me%20bloquearon%20la%20cuenta:%20${appStore.userData?.cuit}`}
        target="_blank"
        rel="noreferrer"
        style={{
          width: 'fit-content', alignSelf: 'center', border: 'none', padding: '10px 40px',
          background: '#009ee3', fontSize: '16px', borderRadius: '16px', color: 'white',
          fontWeight: 600, boxShadow: '0px 5px 20px -10px black', marginTop: '20px',
        }}
      >CONTACTO</a>
      <br />
      <br />
      {appStore.userData?.rejectedCompUrl && (
        <div>
          <h4>Comprobante rechazado:</h4>
          <img style={{ width: '100%' }} src={appStore.userData.rejectedCompUrl} alt="Comprobante rechazado" />
        </div>
      )}
    </div>
  );
}
