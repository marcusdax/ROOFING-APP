'use client';

import React, { useState } from 'react';
import { Modal } from './Modal';

interface ModalButtonProps {
  title: string;
  openButton: React.ReactElement<{ onClick?: () => void }>;
  children: (close: () => void) => React.ReactNode;
}

export function ModalButton({ title, openButton, children }: ModalButtonProps) {
  const [open, setOpen] = useState(false);

  const trigger = React.isValidElement(openButton)
    ? React.cloneElement(openButton, { onClick: () => setOpen(true) })
    : openButton;

  return (
    <>
      {trigger}
      <Modal open={open} onClose={() => setOpen(false)} title={title}>
        {children(() => setOpen(false))}
      </Modal>
    </>
  );
}
