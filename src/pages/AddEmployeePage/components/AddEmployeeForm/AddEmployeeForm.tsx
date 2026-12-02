import React, {
  FC, useEffect, useMemo, useRef,
} from 'react';
import Input from '#web-components/components/FormControls/Input';
import Button from '#web-components/components/Button';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { useController, useFormState } from 'react-hook-form';
import { Control, UseFormTrigger } from 'react-hook-form/dist/types/form';
import { InfoIcon2 } from '#web-components/components/Icons';
import { useStyles } from './AddEmployeeForm.styles';
import { getPersonalIdPattern } from '../../../ContactUs/constants/rules';
import { AddEmployeeFormFields } from '../../types';
import { ID_CARD_PATTERN } from '../../constants';

type AddEmployeeFormProps = {
  handleSearch: () => void;
  control: Control<AddEmployeeFormFields>
  isSubmitting: boolean;
  isLookingUp: boolean;
  trigger: UseFormTrigger<AddEmployeeFormFields>
};

const AddEmployeeForm: FC<AddEmployeeFormProps> = ({
  handleSearch, isSubmitting, isLookingUp, control, trigger,
}) => {
  const classes = useStyles();
  const { t, i18n } = useTranslation('pages');
  const { errors } = useFormState({ control });

  const idCardRules = useMemo(() => ({
    required: t('delegations.addEmployee.idCardNumber.required') as string,
    validate: (value: string) => ID_CARD_PATTERN.test(value.toUpperCase())
      || t('delegations.addEmployee.idCardNumber.invalidFormat') as string,
  }), [t]);

  const { field: idCardNumberField, fieldState: idCardNumberFieldState } = useController({
    name: 'idCardNumber',
    control,
    rules: idCardRules,
  });

  const personalIdRules = useMemo(() => ({
    required: t('delegations.addEmployee.pin.required') as string,
    validate: (value: string) => getPersonalIdPattern().test(value.toUpperCase())
      || t('delegations.addEmployee.pin.invalidFormat') as string,
  }), [t]);

  const { field: personalIdField, fieldState: personalIdFieldState } = useController({
    name: 'personalId',
    control,
    rules: personalIdRules,
  });

  const previousLanguageRef = useRef(i18n.language);
  useEffect(() => {
    if (previousLanguageRef.current === i18n.language) return;
    previousLanguageRef.current = i18n.language;
    const fieldsWithErrors = Object.keys(errors) as (keyof AddEmployeeFormFields)[];
    if (fieldsWithErrors.length > 0) {
      trigger(fieldsWithErrors);
    }
  }, [i18n.language, errors, trigger]);

  return (
    <>
      <Input
        className={clsx(classes.input, classes.idCardInput)}
        label={t('delegations.addEmployee.idCardNumber.label')}
        placeholder={t('delegations.addEmployee.idCardNumber.placeholder')}
        name={idCardNumberField.name}
        value={idCardNumberField.value ?? ''}
        textCase="uppercase"
        onChange={idCardNumberField.onChange}
        onBlur={idCardNumberField.onBlur}
        error={idCardNumberFieldState.error}
        description={t('delegations.addEmployee.idCardNumber.hint')}
        descriptionIcon={<InfoIcon2 />}
        required
      />
      <Input
        className={clsx(classes.input, classes.personalId)}
        label={t('delegations.addEmployee.pin.label')}
        placeholder={t('delegations.addEmployee.pin.placeholder')}
        name={personalIdField.name}
        value={personalIdField.value ?? ''}
        textCase="uppercase"
        onChange={personalIdField.onChange}
        onBlur={personalIdField.onBlur}
        error={personalIdFieldState.error}
        description={t('delegations.addEmployee.pin.hint')}
        descriptionIcon={<InfoIcon2 />}
        required
      />

      <Button
        type="submit"
        className={classes.search}
        onClick={handleSearch}
        disabled={isSubmitting || isLookingUp}
      >
        {t('delegations.addEmployee.search')}
      </Button>
    </>
  );
};

export default AddEmployeeForm;
