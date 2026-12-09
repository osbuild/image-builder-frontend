import { User, ValidationIssue } from '@/store/slices';

export type UserProps = {
  index: number;
  user: User;
  onRemove: () => void;
  issues: {
    errors: ValidationIssue[];
    warnings: ValidationIssue[];
  };
};
