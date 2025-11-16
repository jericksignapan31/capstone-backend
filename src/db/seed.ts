import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../modules/users/users.service';
import { Role } from '../modules/users/enum/role.enum';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  try {
    // Create SuperAdmin user
    const superAdminPassword = await bcrypt.hash('SuperAdmin123!', 10);
    const superAdmin = await usersService['userRepository'].save({
      userName: 'superadmin',
      email: 'superadmin@example.com',
      password: superAdminPassword,
      firstName: 'Super',
      lastName: 'Admin',
      role: Role.SuperAdmin,
      department: 'Administration',
      campus: 'Head Office',
      isSuperUser: true,
      isStaff: true,
      isActive: true,
    });
    console.log('✅ SuperAdmin created:', superAdmin.email);

    // Create Campus Admin users
    const campusAdminPassword = await bcrypt.hash('CampusAdmin123!', 10);

    const campusAdmin1 = await usersService['userRepository'].save({
      userName: 'campusadmin1',
      email: 'campusadmin1@example.com',
      password: campusAdminPassword,
      firstName: 'Campus',
      lastName: 'Admin One',
      role: Role.CampusAdmin,
      department: 'Administration',
      campus: 'Main Campus',
      isStaff: true,
      isActive: true,
    });
    console.log('✅ Campus Admin 1 created:', campusAdmin1.email);

    const campusAdmin2 = await usersService['userRepository'].save({
      userName: 'campusadmin2',
      email: 'campusadmin2@example.com',
      password: campusAdminPassword,
      firstName: 'Campus',
      lastName: 'Admin Two',
      role: Role.CampusAdmin,
      department: 'Administration',
      campus: 'North Campus',
      isStaff: true,
      isActive: true,
    });
    console.log('✅ Campus Admin 2 created:', campusAdmin2.email);

    // Create Faculty users
    const facultyPassword = await bcrypt.hash('Faculty123!', 10);

    const faculty1 = await usersService['userRepository'].save({
      userName: 'faculty1',
      email: 'faculty1@example.com',
      password: facultyPassword,
      firstName: 'John',
      lastName: 'Smith',
      role: Role.Faculty,
      department: 'Computer Science',
      campus: 'Main Campus',
      contactNumber: '+639123456789',
      isActive: true,
    });
    console.log('✅ Faculty 1 created:', faculty1.email);

    const faculty2 = await usersService['userRepository'].save({
      userName: 'faculty2',
      email: 'faculty2@example.com',
      password: facultyPassword,
      firstName: 'Jane',
      lastName: 'Doe',
      role: Role.Faculty,
      department: 'Mathematics',
      campus: 'North Campus',
      contactNumber: '+639987654321',
      isActive: true,
    });
    console.log('✅ Faculty 2 created:', faculty2.email);

    // Create Lab Technician users
    const labTechPassword = await bcrypt.hash('LabTech123!', 10);

    const labTech1 = await usersService['userRepository'].save({
      userName: 'labtech1',
      email: 'labtech1@example.com',
      password: labTechPassword,
      firstName: 'Mike',
      lastName: 'Johnson',
      role: Role.LabTech,
      department: 'Computer Laboratory',
      campus: 'Main Campus',
      contactNumber: '+639111222333',
      isActive: true,
    });
    console.log('✅ Lab Tech 1 created:', labTech1.email);

    const labTech2 = await usersService['userRepository'].save({
      userName: 'labtech2',
      email: 'labtech2@example.com',
      password: labTechPassword,
      firstName: 'Sarah',
      lastName: 'Williams',
      role: Role.LabTech,
      department: 'Science Laboratory',
      campus: 'North Campus',
      contactNumber: '+639444555666',
      isActive: true,
    });
    console.log('✅ Lab Tech 2 created:', labTech2.email);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('Super Admin: superadmin@example.com / SuperAdmin123!');
    console.log('Campus Admin 1: campusadmin1@example.com / CampusAdmin123!');
    console.log('Campus Admin 2: campusadmin2@example.com / CampusAdmin123!');
    console.log('Faculty 1: faculty1@example.com / Faculty123!');
    console.log('Faculty 2: faculty2@example.com / Faculty123!');
    console.log('Lab Tech 1: labtech1@example.com / LabTech123!');
    console.log('Lab Tech 2: labtech2@example.com / LabTech123!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await app.close();
  }
}

void bootstrap();
