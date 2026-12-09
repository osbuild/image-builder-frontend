import React from 'react';

import { Content, Title } from '@patternfly/react-core';

const InstallerStep = () => {
  return (
    <>
      <Content>
        <Title headingLevel='h2' size='lg'>
          Installer
        </Title>
        <Content component='small'>
          Configure installer options for your image.
        </Content>
      </Content>
    </>
  );
};

export default InstallerStep;
