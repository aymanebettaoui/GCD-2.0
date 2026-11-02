/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ViewType } from '../../types';
import { LoginView } from './LoginView';
import { RegisterView } from './RegisterView';

interface AuthViewProps {
  initialMode: 'connexion' | 'inscription';
  onNavigate: (view: ViewType) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ initialMode, onNavigate }) => {
  if (initialMode === 'inscription') {
    return <RegisterView onNavigate={onNavigate} />;
  }
  return <LoginView onNavigate={onNavigate} />;
};
