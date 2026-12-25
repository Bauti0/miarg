import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DATA_URIS as D } from '../assets/uris.js';
import { useAppStore } from '../state.js';
import { DownChevron, PageHeader, PageWrapper } from './ui.js';
import DNIPhotoCard from './DNIPhotoCard.js';

const currentTimestamp = new Date().toLocaleString('es').replace(',', '') + ' hs';
const dniBackgroundImg = D[18];

export default function UserStatusBadge() {
  const [isDniLoading, setDniLoading] = useState(true);
  const [isQrVisible, setQrVisible] = useState(false);
  const { userData: rawUserData } = useAppStore();
  const userData: any = rawUserData || {};

  return (
    <PageWrapper>
      <div className="PIN">
        <PageHeader fallbackPath="/misdocumentos" />
        <div className="DNI_contentContainer">
          <div className="DNI_content">
            <div className="DNI_contentPaddingAddition">
              <span className="DNI_contentUsername">{`${userData.name} ${userData.surname}`}</span>
              <div className="DNIDigital_photoContainer">
                <div style={{ opacity: isDniLoading ? '0' : '1' }}>
                  <DNIPhotoCard
                    data={userData}
                    stopLoading={() => { setDniLoading(false); }}
                    repositionedData={userData.dataPosition || { bottom: 0, left: 0 }}
                  />
                </div>
                <span style={{ display: isDniLoading ? 'block' : 'none' }}>Aún no se ha cargado tu DNI digital</span>
              </div>
              <span className="DNI_lastAct">Última actualización: {currentTimestamp}</span>
            </div>
            <div className="DNI_contentInfoContainer">
              <div className="DNI_contentBtnContainer">
                <div className="DNI_contentBtn">
                  <img width="22px" src={D[21]} alt="Dni eye Icon" />
                  <span>Ver detalle</span>
                  <Link to="/dnidetail" className="unstylebutton DNI_openDetailLink" />
                </div>
                <div className="DNI_contentBtn">
                  <img width="15px" src={D[22]} alt="Dni Close Icon" />
                  <span>Desactivar DNI</span>
                  <Link to="/dnidigital/deactivated" className="unstylebutton DNI_openDetailLink" />
                </div>
              </div>
              <div className="DNI_contentBtn" onClick={() => setQrVisible(!isQrVisible)}>
                <img width="22px" src={D[23]} alt="Dni Qr Icon" />
                <span>Verifica código QR</span>
                <div style={{ margin: '0 10px -5px auto' }}>
                  <DownChevron />
                </div>
              </div>
              {isQrVisible && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 30px' }}>
                  <img src={dniBackgroundImg} alt="qrImg" style={{ width: '240px' }} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
