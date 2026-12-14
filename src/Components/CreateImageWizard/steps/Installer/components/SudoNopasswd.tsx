import React, { useMemo, useState } from 'react';

import {
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  Label,
  LabelGroup,
  MenuToggle,
  MenuToggleElement,
  Select,
  SelectList,
  SelectOption,
  TextInputGroup,
  TextInputGroupMain,
} from '@patternfly/react-core';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  addSudoNopasswd,
  removeSudoNopasswd,
  selectSudoNopasswd,
  selectUserGroups,
  selectUsers,
  validateInstallerSlice,
} from '@/store/slices/wizard';

const SudoNopasswd = () => {
  const dispatch = useAppDispatch();
  const sudoNopasswd = useAppSelector(selectSudoNopasswd);
  const users = useAppSelector(selectUsers);
  const groups = useAppSelector(selectUserGroups);
  const [isOpen, setIsOpen] = useState(false);
  const [filterValue, setFilterValue] = useState('');

  const { errors } = validateInstallerSlice(sudoNopasswd, users, groups);
  const errorMessage = errors.length > 0 ? errors[0].message : '';

  const availableOptions = useMemo(() => {
    const userOptions = users.filter((u) => u.name.trim()).map((u) => u.name);
    const groupOptions = groups
      .filter((g) => g.name.trim())
      .map((g) => `%${g.name}`);
    return [...userOptions, ...groupOptions].filter(
      (option) => !sudoNopasswd.includes(option),
    );
  }, [users, groups, sudoNopasswd]);

  const filteredOptions = useMemo(() => {
    if (!filterValue) return availableOptions;
    const lower = filterValue.toLowerCase();
    return availableOptions.filter((option) =>
      option.toLowerCase().includes(lower),
    );
  }, [availableOptions, filterValue]);

  const onToggleClick = () => {
    setIsOpen(!isOpen);
  };

  const onInputClick = () => {
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  const onTextInputChange = (_event: React.FormEvent, value: string) => {
    setFilterValue(value);
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  const onOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setFilterValue('');
    }
  };

  const onSelect = (_event?: React.MouseEvent, value?: string | number) => {
    if (value && typeof value === 'string') {
      dispatch(addSudoNopasswd(value));
      setFilterValue('');
    }
  };

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      variant='typeahead'
      onClick={onToggleClick}
      isExpanded={isOpen}
      isFullWidth
    >
      <TextInputGroup isPlain>
        <TextInputGroupMain
          value={filterValue}
          onClick={onInputClick}
          onChange={onTextInputChange}
          autoComplete='off'
          isExpanded={isOpen}
          aria-label='Filter users and groups'
          placeholder='Select user or group'
        >
          {sudoNopasswd.length > 0 && (
            <LabelGroup numLabels={4} className='pf-v6-u-mr-sm'>
              {sudoNopasswd.map((entry) => (
                <Label
                  key={entry}
                  color='blue'
                  onClose={() => dispatch(removeSudoNopasswd(entry))}
                  closeBtnAriaLabel={`Remove ${entry}`}
                >
                  {entry}
                </Label>
              ))}
            </LabelGroup>
          )}
        </TextInputGroupMain>
      </TextInputGroup>
    </MenuToggle>
  );

  return (
    <FormGroup label='Passwordless sudo access'>
      <Select
        isScrollable
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        toggle={toggle}
        shouldFocusFirstItemOnOpen={false}
      >
        <SelectList>
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <SelectOption key={option} value={option}>
                {option}
              </SelectOption>
            ))
          ) : (
            <SelectOption isDisabled>No available options</SelectOption>
          )}
        </SelectList>
      </Select>
      <FormHelperText>
        <HelperText>
          {errorMessage ? (
            <HelperTextItem variant='error'>{errorMessage}</HelperTextItem>
          ) : (
            <HelperTextItem>
              Allow selected users and groups to run sudo without a password.
              Groups are prefixed with %.
            </HelperTextItem>
          )}
        </HelperText>
      </FormHelperText>
    </FormGroup>
  );
};

export default SudoNopasswd;
