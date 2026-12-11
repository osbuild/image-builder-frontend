import React from 'react';

import { Content, Title } from '@patternfly/react-core';

import SudoNopasswd from './components/SudoNopasswd';
import UnattendedSwitch from './components/UnattendedSwitch';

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
      <UnattendedSwitch />
      <SudoNopasswd />
    </>
  );
};

export default InstallerStep;
