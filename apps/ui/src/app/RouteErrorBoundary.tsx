import { Component, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

import { ROUTE_ERROR_COPY } from "@/app/RouteErrorBoundary.constants";

function RouteErrorMessage() {
  const location = useLocation();

  return (
    <div className='ui bare'>
      <main id='screen' role='alert'>
        <p>{ROUTE_ERROR_COPY.message}</p>
        <Link to={location} reloadDocument>
          {ROUTE_ERROR_COPY.reload}
        </Link>
      </main>
    </div>
  );
}

/**
 * Shows a message in place of a page that threw while rendering, so the screen never goes blank. React only
 * offers this as a class, and the router's own `errorElement` does nothing outside a data router.
 */
export class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  static getDerivedStateFromError() {
    return { failed: true };
  }

  override state = { failed: false };

  override render() {
    if (this.state.failed) {
      return <RouteErrorMessage />;
    }

    return this.props.children;
  }
}
