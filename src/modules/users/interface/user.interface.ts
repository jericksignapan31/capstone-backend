export interface User {
  userId: string;
  userName: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  isSuperUser?: boolean;
  isStaff?: boolean;
  isActive?: boolean;
  userCreated?: Date;
  userUpdated?: Date;
  contactNumber?: string;
  role: string;
  department: string;
  campus: string;
}
