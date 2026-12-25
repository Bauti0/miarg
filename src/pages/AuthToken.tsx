import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchApi } from '../api.js';
import { useAppStore } from '../state.js';
import { LoadingSpinner } from '../components/ui.js';

export default function AuthToken() {
  const { updateUserData, setUserId, fetchConfigData } = useAppStore();
  const { tokenId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchApi(`auth/verify-token/${tokenId}`, { method: 'POST' })
      .then(async (response: any) => {
        sessionStorage.setItem('showNewLinkInfo', 'true');
        sessionStorage.setItem('freeTrialDiagloShown', 'true');
        updateUserData(response.data);
        setUserId(response.data.id);
        await fetchConfigData();
        navigate('/');
      })
      .catch((err: any) => {
        console.error(err.message);
        navigate('/');
      });
  }, []);

  return <LoadingSpinner message="Cargando información..." />;
}
