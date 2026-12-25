import { useEffect, useRef } from 'react';
import pdf417 from '../lib/pdf417.js';
import { useAppStore } from '../state.js';
import { PageHeader, PageWrapper } from '../components/ui.js';

export default function DNIDetail() {
  const userData: any = useAppStore().userData || {};
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const user: any = {};
    Object.keys(userData).forEach((key) => {
      user[key] = userData[key]?.value === '' || userData[key]?.value !== undefined ? userData[key]?.value : userData[key];
    });
    user.birth = user.birth || '';
    user.dniIssueDate = user.dniIssueDate || '';
    user.dniExpirationDate = user.dniExpirationDate || '';
    user.nroTramite = user.nroTramite || '';
    user.surname = user.surname || '';
    user.name = user.name || '';
    user.sex = user.sex || '';
    user.dni = user.dni || '';
    let birthParts = user.birth.split('/');
    birthParts = `${birthParts[1] || ''}/${birthParts[0] || ''}/${birthParts[2] || ''}`;
    let issueDateParts = user.dniIssueDate.split('/');
    issueDateParts = `${issueDateParts[1] || ''}/${issueDateParts[0] || ''}/${issueDateParts[2] || ''}`;
    const pdf417String = `${user.nroTramite.slice(0, -4)}@${user.surname}@${user.name}@${user.sex.split('')[0]}@${user.dni}@A@${birthParts}@${issueDateParts}`;
    const canvasElement = canvasRef.current;
    if (canvasElement) pdf417.draw(pdf417String, canvasElement, 4);
  }, [userData]);

  return (
    <PageWrapper>
      <div className="PIN">
        <PageHeader fallbackPath="/dnidigital" />
        <div className="DNI_content" style={{ alignItems: 'center', margin: '20px 20px 40px' }}>
          <img src={userData.photoUrl} alt="DNI_photo" className="Detail_photo" />
          <div style={{ marginTop: '17px' }}>
            <canvas ref={canvasRef} style={{ width: '100%' }} />
          </div>
          <div className="Detail_grid">
            <div className="Detail_field">
              <span className="Detail_label">DNI</span>
              <span className="Detail_value">{userData.dni}</span>
            </div>
            <div className="Detail_field">
              <span className="Detail_label">Número de trámite</span>
              <span className="Detail_value">{userData.nroTramite?.slice(0, -4)}</span>
            </div>
            <div className="Detail_field">
              <span className="Detail_label">Fecha de emisión</span>
              <span className="Detail_value">{userData.dniIssueDate}</span>
            </div>
            <div className="Detail_field">
              <span className="Detail_label">Fecha de vencimiento</span>
              <span className="Detail_value">{userData.dniExpirationDate}</span>
            </div>
          </div>
          <hr className="Detail_divider" />
          <div className="Detail_list">
            <div className="Detail_field">
              <span className="Detail_label">Nombre</span>
              <span className="Detail_value">{userData.name}</span>
            </div>
            <div className="Detail_field">
              <span className="Detail_label">Apellido</span>
              <span className="Detail_value">{userData.surname}</span>
            </div>
            <div className="Detail_field">
              <span className="Detail_label">Sexo</span>
              <span className="Detail_value">{userData.sex?.split('')[0]}</span>
            </div>
            <div className="Detail_field">
              <span className="Detail_label">Fecha de nacimiento</span>
              <span className="Detail_value">{userData.birth}</span>
            </div>
            <div className="Detail_field">
              <span className="Detail_label">Nacionalidad</span>
              <span className="Detail_value">AR</span>
            </div>
            <div className="Detail_field">
              <span className="Detail_label">Lugar de nacimiento</span>
              <span className="Detail_value">ARGENTINA</span>
            </div>
            <div className="Detail_field">
              <span className="Detail_label">Domicilio</span>
              <span className="Detail_value">{userData.address}</span>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
