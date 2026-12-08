import React from 'react';
import logoImg from './logo.png';

export default function Logo({ size = 36, width, height }) {
  return (
    <img
      src={logoImg}
      alt="MyMachine.in"
      style={{ width: width || size, height: height || size, objectFit: 'contain' }}
    />
  );
}
