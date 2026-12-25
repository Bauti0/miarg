import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DATA_URIS } from '../assets/uris.js';
import { useAppStore } from '../state.js';
import { DownChevron, PageHeader, PageWrapper } from '../components/ui.js';

const dniBackgroundImg = DATA_URIS[18];

export default function DNIViewer() {
  const appStore = useAppStore();
  const toggleSection = (event: any) => {
    const contentElement = event.target.parentElement.parentElement.childNodes[1] as HTMLElement;
    if ('flex' === contentElement.style.display) {
      contentElement.style.display = 'none';
      event.target.style.border = 'none';
    } else {
      contentElement.style.display = 'flex';
      event.target.style.borderBottom = '1px solid #949494';
    }
  };
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#3730ba');
  }, []);
  return (
    <PageWrapper>
      <div className="Docs">
        <PageHeader title="Documentos" />
        <div className="Docs_content">
          <div className="Docs_contentCard">
            <div className="Docs_contentCardFirst">
              <div className="Docs_contentCardSVG">
                <img src={DATA_URIS[19]} width="50px" alt="dniicon" />
              </div>
              <div className="Docs_contentCardTitle">
                <span>Documento Nacional de Identidad (DNI)</span>
              </div>
              <div className="Docs_contentCardDownArrowSVG">
                <DownChevron />
              </div>
              <div onClick={toggleSection} className="Docs_contentCardFirstBtn" />
            </div>
            <div className="Docs_contentOpen">
              <div className="Docs_contentOpenInfoContainer" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                <div className="Docs_contentOpenInfo">
                  <div className="Docs_contentOpenInfo2" style={{ marginTop: 0 }}>
                    <div>
                      <span className="Docs_contentOpenInfoTitle">Documento</span>
                      <span className="Docs_contentOpenInfoInfo">{appStore.userData?.dni}</span>
                    </div>
                    <div>
                      <span className="Docs_contentOpenInfoTitle">Fecha de vencimiento</span>
                      <span className="Docs_contentOpenInfoInfo">-</span>
                    </div>
                  </div>
                  <div className="Docs_contentOpenInfo2">
                    <div>
                      <span className="Docs_contentOpenInfoTitle">Nombre</span>
                      <span className="Docs_contentOpenInfoInfo">{appStore.userData?.name}</span>
                    </div>
                    <div>
                      <span className="Docs_contentOpenInfoTitle">Apellido</span>
                      <span className="Docs_contentOpenInfoInfo">{appStore.userData?.surname}</span>
                    </div>
                  </div>
                </div>
                <Link to="/dnidigital" className="Docs_contentOpenBtn">Ver DNI Digital</Link>
              </div>
            </div>
          </div>
          <div className="Docs_contentCard">
            <div className="Docs_contentCardFirst">
              <div className="Docs_contentCardSVG">
                <img src={DATA_URIS[20]} width="50px" alt="licenseSVG" />
              </div>
              <div className="Docs_contentCardTitle">
                <span>Licencia Nacional de Conducir</span>
              </div>
              <div className="Docs_contentCardDownArrowSVG">
                <DownChevron />
              </div>
              <div onClick={toggleSection} className="Docs_contentCardFirstBtn" />
            </div>
            <div className="Docs_contentOpen" style={{ padding: '0px' }}>
              <div className="Docs_contentOpenInfoContainer" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                <div className="Docs_licenseFirstAd">
                  <p>
                    Si te<b> retuvieron o inhabilitaron </b>la licencia física,
                    <b> no podés circular con la licencia digital. </b>Hacerlo constituye un delito.
                  </p>
                </div>
                <div className="Docs_licenseContentOpenInfo">
                  <span>{`Última actualización ${new Date().toLocaleString('es').replace(',', '/')} hs`}</span>
                  <img src={dniBackgroundImg} alt="licenseQR" className="Docs_licenseQR" />
                  <div className="Docs_licenseStateContent">
                    <div>
                      <span>Estado</span>
                      <b>
                        <span className="Docs_licenseVigenteCircle" />
                        Vigente
                      </b>
                    </div>
                    <div>
                      <span>Fecha de vencimiento</span>
                      <b>20/03/2026</b>
                    </div>
                  </div>
                </div>
                <div className="Docs_licenseBtnContainer">
                  <span>Ministerio de Transporte</span>
                  <Link to="/dnidigital" className="Docs_contentOpenBtn">Ver mi licencia</Link>
                </div>
                <div className="Docs_licenseBottom">
                  Si los datos y/o vigencia de tu licencia están desactualizados
                  <span> solicitá la rectificación </span>a la Agencia Nacional de Seguridad Vial.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
