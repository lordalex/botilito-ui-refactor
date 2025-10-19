import ClientLoader from './ClientLoader';

// This is a Server Component. It renders the ClientLoader,
// which in turn handles the client-side-only dynamic import.
export default function PaginaDeEntrada() {
  return <ClientLoader />;
}
