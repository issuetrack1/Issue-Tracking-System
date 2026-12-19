import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create roles
  const roles = await Promise.all([
    prisma.role.create({
      data: {
        name: 'SYSTEM_ADMIN',
        description: 'System Administrator with full access',
      },
    }),
    prisma.role.create({
      data: {
        name: 'PROJECT_MANAGER',
        description: 'Project Manager overseeing issue resolution',
      },
    }),
    prisma.role.create({
      data: {
        name: 'TRACKING_OFFICER',
        description: 'Tracking Officer managing issue workflow',
      },
    }),
    prisma.role.create({
      data: {
        name: 'CUSTOMER_TEAM',
        description: 'Customer Team handling user inquiries',
      },
    }),
    prisma.role.create({
      data: {
        name: 'COMMISSIONER',
        description: 'Commissioner with oversight access',
      },
    }),
    prisma.role.create({
      data: {
        name: 'ICSMIS_USER',
        description: 'ICSMIS User submitting and tracking issues',
      },
    }),
  ]);

  console.log('Created roles:', roles.map(r => r.name).join(', '));

  // Create permissions
  const permissions = await Promise.all([
    prisma.permission.create({
      data: {
        name: 'create_issue',
        description: 'Create new issues',
        resource: 'issue',
        action: 'create',
      },
    }),
    prisma.permission.create({
      data: {
        name: 'read_issue',
        description: 'View issues',
        resource: 'issue',
        action: 'read',
      },
    }),
    prisma.permission.create({
      data: {
        name: 'update_issue',
        description: 'Update issues',
        resource: 'issue',
        action: 'update',
      },
    }),
    prisma.permission.create({
      data: {
        name: 'delete_issue',
        description: 'Delete issues',
        resource: 'issue',
        action: 'delete',
      },
    }),
    prisma.permission.create({
      data: {
        name: 'manage_users',
        description: 'Manage user accounts',
        resource: 'user',
        action: 'manage',
      },
    }),
    prisma.permission.create({
      data: {
        name: 'manage_institutions',
        description: 'Manage institutions',
        resource: 'institution',
        action: 'manage',
      },
    }),
    prisma.permission.create({
      data: {
        name: 'generate_reports',
        description: 'Generate and export reports',
        resource: 'report',
        action: 'generate',
      },
    }),
    prisma.permission.create({
      data: {
        name: 'verify_issue',
        description: 'Verify issue solutions',
        resource: 'issue',
        action: 'verify',
      },
    }),
  ]);

  console.log('Created permissions:', permissions.map(p => p.name).join(', '));

  // Assign permissions to roles
  const systemAdminRole = roles.find(r => r.name === 'SYSTEM_ADMIN');
  const projectManagerRole = roles.find(r => r.name === 'PROJECT_MANAGER');
  const trackingOfficerRole = roles.find(r => r.name === 'TRACKING_OFFICER');
  const customerTeamRole = roles.find(r => r.name === 'CUSTOMER_TEAM');
  const commissionerRole = roles.find(r => r.name === 'COMMISSIONER');
  const icsmisUserRole = roles.find(r => r.name === 'ICSMIS_USER');

  // System Admin gets all permissions
  await Promise.all(
    permissions.map(permission =>
      prisma.rolePermission.create({
        data: {
          roleId: systemAdminRole!.id,
          permissionId: permission.id,
        },
      })
    )
  );

  // Project Manager permissions
  const pmPermissions = ['create_issue', 'read_issue', 'update_issue', 'generate_reports', 'verify_issue'];
  await Promise.all(
    permissions
      .filter(p => pmPermissions.includes(p.name))
      .map(permission =>
        prisma.rolePermission.create({
          data: {
            roleId: projectManagerRole!.id,
            permissionId: permission.id,
          },
        })
      )
  );

  // Tracking Officer permissions
  const toPermissions = ['read_issue', 'update_issue', 'generate_reports'];
  await Promise.all(
    permissions
      .filter(p => toPermissions.includes(p.name))
      .map(permission =>
        prisma.rolePermission.create({
          data: {
            roleId: trackingOfficerRole!.id,
            permissionId: permission.id,
          },
        })
      )
  );

  // Customer Team permissions
  const ctPermissions = ['create_issue', 'read_issue', 'update_issue'];
  await Promise.all(
    permissions
      .filter(p => ctPermissions.includes(p.name))
      .map(permission =>
        prisma.rolePermission.create({
          data: {
            roleId: customerTeamRole!.id,
            permissionId: permission.id,
          },
        })
      )
  );

  // Commissioner permissions
  const commPermissions = ['read_issue', 'generate_reports'];
  await Promise.all(
    permissions
      .filter(p => commPermissions.includes(p.name))
      .map(permission =>
        prisma.rolePermission.create({
          data: {
            roleId: commissionerRole!.id,
            permissionId: permission.id,
          },
        })
      )
  );

  // ICSMIS User permissions
  const userPermissions = ['create_issue', 'read_issue'];
  await Promise.all(
    permissions
      .filter(p => userPermissions.includes(p.name))
      .map(permission =>
        prisma.rolePermission.create({
          data: {
            roleId: icsmisUserRole!.id,
            permissionId: permission.id,
          },
        })
      )
  );

  console.log('Assigned permissions to roles');

  // Create default institution
  const institution = await prisma.institution.create({
    data: {
      name: 'ICSMIS Headquarters',
      code: 'ICSMIS-HQ',
      description: 'Main ICSMIS institution',
      address: 'Freetown, Sierra Leone',
      phone: '+232-76-123456',
      email: 'info@icsmis.sl',
    },
  });

  console.log('Created institution:', institution.name);

  // Create default department
  const department = await prisma.department.create({
    data: {
      name: 'IT Department',
      code: 'IT',
      institutionId: institution.id,
    },
  });

  console.log('Created department:', department.name);

  // Create ICSMIS modules
  const modules = await Promise.all([
    prisma.icsMisModule.create({
      data: {
        name: 'Tax Administration',
        code: 'TAX',
        description: 'Tax management and administration module',
      },
    }),
    prisma.icsMisModule.create({
      data: {
        name: 'Customs Management',
        code: 'CUSTOMS',
        description: 'Customs and border management module',
      },
    }),
    prisma.icsMisModule.create({
      data: {
        name: 'Revenue Collection',
        code: 'REVENUE',
        description: 'Revenue collection and management module',
      },
    }),
    prisma.icsMisModule.create({
      data: {
        name: 'Audit Management',
        code: 'AUDIT',
        description: 'Audit and compliance module',
      },
    }),
    prisma.icsMisModule.create({
      data: {
        name: 'Reporting',
        code: 'REPORT',
        description: 'Reporting and analytics module',
      },
    }),
  ]);

  console.log('Created modules:', modules.map(m => m.name).join(', '));

  // Create issue types
  const issueTypes = await Promise.all([
    prisma.issueType.create({
      data: {
        name: 'Bug',
        description: 'Software defect or error',
      },
    }),
    prisma.issueType.create({
      data: {
        name: 'Enhancement',
        description: 'Improvement to existing functionality',
      },
    }),
    prisma.issueType.create({
      data: {
        name: 'New Feature',
        description: 'New functionality request',
      },
    }),
    prisma.issueType.create({
      data: {
        name: 'Configuration',
        description: 'System configuration issue',
      },
    }),
    prisma.issueType.create({
      data: {
        name: 'Performance',
        description: 'Performance-related issue',
      },
    }),
    prisma.issueType.create({
      data: {
        name: 'Access',
        description: 'Access and permission issue',
      },
    }),
  ]);

  console.log('Created issue types:', issueTypes.map(t => t.name).join(', '));

  // Create default admin user
  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@fcsc.com',
      password: hashedPassword,
      firstName: 'System',
      lastName: 'Administrator',
      institutionId: institution.id,
      departmentId: department.id,
      roleId: systemAdminRole!.id,
    },
  });

  console.log('Created admin user:', adminUser.email);

  console.log('Database seed completed successfully!');
  console.log('\nDefault login credentials:');
  console.log('Admin: admin@fcsc.com / Admin@123');
}

main()
  .catch((e) => {
    console.error('Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
