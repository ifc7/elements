import '@ifc7/elements/styles.min.css';

import { API } from '@ifc7/elements';
import React from 'react';

export const StoplightAPI: React.FC = () => {
  return (
    <API
      router="history"
      basePath="zoom-api"
      apiDescriptionUrl="https://raw.githubusercontent.com/stoplightio/Public-APIs/master/reference/zoom/openapi.yaml"
    />
  );
};
