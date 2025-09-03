import { NextRequest, NextResponse } from 'next/server';
import { hasPermission, hasAnyPermission } from '@/lib/permissions';
import { PermissionName } from '@/types';

/**
 * Middleware to check if user has required permission
 */
export function requirePermission(permission: PermissionName) {
  return async function permissionMiddleware(
    request: NextRequest,
    handler: (request: NextRequest) => Promise<NextResponse>
  ): Promise<NextResponse> {
    try {
      const hasRequiredPermission = await hasPermission(permission);
      
      if (!hasRequiredPermission) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      return handler(request);
    } catch (error) {
      console.error('Permission check error:', error);
      return NextResponse.json(
        { error: 'Permission check failed' },
        { status: 500 }
      );
    }
  };
}

/**
 * Middleware to check if user has any of the required permissions
 */
export function requireAnyPermission(permissions: PermissionName[]) {
  return async function anyPermissionMiddleware(
    request: NextRequest,
    handler: (request: NextRequest) => Promise<NextResponse>
  ): Promise<NextResponse> {
    try {
      const hasRequiredPermission = await hasAnyPermission(permissions);
      
      if (!hasRequiredPermission) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      return handler(request);
    } catch (error) {
      console.error('Permission check error:', error);
      return NextResponse.json(
        { error: 'Permission check failed' },
        { status: 500 }
      );
    }
  };
}

/**
 * Higher-order function to wrap API route handlers with permission checks
 */
export function withPermission(
  permission: PermissionName,
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return requirePermission(permission)({} as NextRequest, handler);
}

/**
 * Higher-order function to wrap API route handlers with any permission check
 */
export function withAnyPermission(
  permissions: PermissionName[],
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return requireAnyPermission(permissions)({} as NextRequest, handler);
}

/**
 * Permission checking decorator for API routes
 */
export function checkPermission(permission: PermissionName) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (request: NextRequest, ...args: any[]) {
      try {
        const hasRequiredPermission = await hasPermission(permission);
        
        if (!hasRequiredPermission) {
          return NextResponse.json(
            { error: 'Insufficient permissions' },
            { status: 403 }
          );
        }

        return originalMethod.apply(this, [request, ...args]);
      } catch (error) {
        console.error('Permission check error:', error);
        return NextResponse.json(
          { error: 'Permission check failed' },
          { status: 500 }
        );
      }
    };

    return descriptor;
  };
}

/**
 * Permission checking decorator for API routes with any permission
 */
export function checkAnyPermission(permissions: PermissionName[]) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (request: NextRequest, ...args: any[]) {
      try {
        const hasRequiredPermission = await hasAnyPermission(permissions);
        
        if (!hasRequiredPermission) {
          return NextResponse.json(
            { error: 'Insufficient permissions' },
            { status: 403 }
          );
        }

        return originalMethod.apply(this, [request, ...args]);
      } catch (error) {
        console.error('Permission check error:', error);
        return NextResponse.json(
          { error: 'Permission check failed' },
          { status: 500 }
        );
      }
    };

    return descriptor;
  };
}
