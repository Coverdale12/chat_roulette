import { useEffect } from 'react';
import { BlockedContext } from './blocked-context';
import { useNavigate } from 'react-router';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getData } from 'shared/api';


type BlockedStatus = {
  is_blocked: boolean,
  user_id: number,
  username: string
}


const BlockedProvider = ({ children }: { children: React.ReactNode }) => {
  const [isBlocked, setBlocked] = useState<boolean>(false);
  const navigate = useNavigate()
  const { data } = useQuery<BlockedStatus>({
    queryKey: ["blocked"],
    queryFn: () => getData("/api/user/blocked")
  });

  useEffect(() => {
    if (!data) return
    setBlocked(data.is_blocked)
    if(data.is_blocked) navigate("/block")
  }, [data])


  return (
    <BlockedContext.Provider value={{ isBlocked, setBlocked }}>
      {children}
    </BlockedContext.Provider>
  );
};

export default BlockedProvider