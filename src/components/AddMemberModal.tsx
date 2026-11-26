import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { HealthCondition, FamilyMember } from '../types';
import { MemberForm } from './MemberForm';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility';

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddMemberModal: React.FC<AddMemberModalProps> = ({ isOpen, onClose }) => {
  const { addFamilyMember, t, language } = useApp();
  const [name, setName] = useState('');
  const [age, setAge] = useState<number>(28);
  const [role, setRole] = useState<FamilyMember['relationship']>('Other');
  const [condition, setCondition] = useState<HealthCondition>('none');
  const [notes, setNotes] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogAccessibility(isOpen, onClose, dialogRef);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addFamilyMember({
      name: name.trim(),
      age: Number(age),
      relationship: role,
      condition,
      customNotes: notes.trim(),
    });

    onClose();
  };

  const isHi = language === 'hi';
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-form-title"
        tabIndex={-1}
      >
        <MemberForm
          variant="modal"
          values={{ name, age, relationship: role, condition, notes }}
          onNameChange={setName}
          onAgeChange={setAge}
          onRelationshipChange={setRole}
          onConditionChange={setCondition}
          onNotesChange={setNotes}
          onSubmit={handleSubmit}
          onCancel={onClose}
          isHindi={isHi}
          labels={{ name: t.name, age: t.age, role: t.role, condition: t.condition }}
          conditionsList={t.conditionsList}
          title={isHi ? 'नया पारिवारिक सदस्य जोड़ें' : 'Add a family member'}
          cancelLabel="Cancel"
          submitLabel="Add Member"
          namePlaceholder="e.g. Aarav, Ramesh Ji, Savitri"
          notesPlaceholder="e.g. Uses rescue inhaler, morning walk habit"
          maxAge={115}
        />
      </div>
    </div>
  );
};
