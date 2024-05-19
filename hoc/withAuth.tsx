'use client'
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import React from 'react';

type WithAuthProps = {
  [key: string]: any;
};

const Loading = () => <div>Loading...</div>;

const useAuthRedirect = () => {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'loading') return; // Do nothing while loading
    if (!session) {
      // If not authenticated or not verified, redirect to the signin page
      router.replace('/auth/signin');
    }
  }, [status, session, router]);

  return { status };
};

const withAuth = <P extends WithAuthProps = WithAuthProps>(
  WrappedComponent: React.ComponentType<P>
) => {
  const AuthComponent = (props: P) => {
    const { status } = useAuthRedirect();

    if (status === 'loading') {
      return <Loading />;
    }

    return <WrappedComponent {...props} />;
  };

  return AuthComponent;
};

export default withAuth;