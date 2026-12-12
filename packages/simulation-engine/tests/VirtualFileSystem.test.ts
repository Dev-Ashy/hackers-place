// ============================================================================
// VIRTUAL FILE SYSTEM - Unit Tests
// ============================================================================

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { VirtualFileSystem } from '../src/virtual/VirtualFileSystem.js';
import type { FsNode } from '../src/types/machine.js';

function createTestFs(): VirtualFileSystem {
  const root: FsNode = {
    name: '/',
    type: 'directory',
    permissions: { owner: 'root', group: 'root', mode: 'drwxr-xr-x' },
    size: 0,
    modifiedAt: Date.now(),
    children: [
      {
        name: 'etc',
        type: 'directory',
        permissions: { owner: 'root', group: 'root', mode: 'drwxr-xr-x' },
        size: 0,
        modifiedAt: Date.now(),
        children: [
          {
            name: 'passwd',
            type: 'file',
            permissions: { owner: 'root', group: 'root', mode: '-rw-r--r--' },
            content: 'root:x:0:0:root:/root:/bin/bash\nadmin:x:1000:1000::/home/admin:/bin/bash',
            size: 60,
            modifiedAt: Date.now(),
          },
          {
            name: 'hosts',
            type: 'file',
            permissions: { owner: 'root', group: 'root', mode: '-rw-r--r--' },
            content: '127.0.0.1 localhost\n10.10.20.15 target',
            size: 40,
            modifiedAt: Date.now(),
          },
        ],
      },
      {
        name: 'home',
        type: 'directory',
        permissions: { owner: 'root', group: 'root', mode: 'drwxr-xr-x' },
        size: 0,
        modifiedAt: Date.now(),
        children: [
          {
            name: 'admin',
            type: 'directory',
            permissions: { owner: 'admin', group: 'admin', mode: 'drwxr-xr-x' },
            size: 0,
            modifiedAt: Date.now(),
            children: [
              {
                name: 'user.txt',
                type: 'file',
                permissions: { owner: 'admin', group: 'admin', mode: '-rw-r--r--' },
                content: 'CYBER{test_flag_12345}',
                size: 22,
                modifiedAt: Date.now(),
              },
            ],
          },
        ],
      },
      {
        name: 'var',
        type: 'directory',
        permissions: { owner: 'root', group: 'root', mode: 'drwxr-xr-x' },
        size: 0,
        modifiedAt: Date.now(),
        children: [
          {
            name: 'www',
            type: 'directory',
            permissions: { owner: 'www-data', group: 'www-data', mode: 'drwxr-xr-x' },
            size: 0,
            modifiedAt: Date.now(),
            children: [
              {
                name: 'index.html',
                type: 'file',
                permissions: { owner: 'www-data', group: 'www-data', mode: '-rw-r--r--' },
                content: '<html><body>Hello World</body></html>',
                size: 38,
                modifiedAt: Date.now(),
              },
            ],
          },
        ],
      },
    ],
  };

  return new VirtualFileSystem(root);
}

describe('VirtualFileSystem', () => {
  describe('getNode', () => {
    it('should get root node', () => {
      const fs = createTestFs();
      const root = fs.getNode('/');
      assert.equal(root?.name, '/');
      assert.equal(root?.type, 'directory');
    });

    it('should get nested file', () => {
      const fs = createTestFs();
      const node = fs.getNode('/etc/passwd');
      assert.equal(node?.name, 'passwd');
      assert.equal(node?.type, 'file');
    });

    it('should return null for non-existent path', () => {
      const fs = createTestFs();
      const node = fs.getNode('/nonexistent');
      assert.equal(node, null);
    });

    it('should get directory', () => {
      const fs = createTestFs();
      const node = fs.getNode('/home/admin');
      assert.equal(node?.name, 'admin');
      assert.equal(node?.type, 'directory');
    });
  });

  describe('readFile', () => {
    it('should read file content', () => {
      const fs = createTestFs();
      const content = fs.readFile('/etc/passwd');
      assert.ok(content.includes('root:x:0:0'));
    });

    it('should throw for non-existent file', () => {
      const fs = createTestFs();
      assert.throws(() => fs.readFile('/nonexistent'), /No such file/);
    });

    it('should throw for directory', () => {
      const fs = createTestFs();
      assert.throws(() => fs.readFile('/etc'), /Is a directory/);
    });
  });

  describe('writeFile', () => {
    it('should create new file', () => {
      const fs = createTestFs();
      fs.writeFile('/home/admin/newfile.txt', 'hello');
      assert.equal(fs.readFile('/home/admin/newfile.txt'), 'hello');
    });

    it('should overwrite existing file', () => {
      const fs = createTestFs();
      fs.writeFile('/etc/passwd', 'new content');
      assert.equal(fs.readFile('/etc/passwd'), 'new content');
    });

    it('should throw for non-existent directory', () => {
      const fs = createTestFs();
      assert.throws(() => fs.writeFile('/nonexistent/file.txt', 'data'), /No such directory/);
    });
  });

  describe('mkdir', () => {
    it('should create directory', () => {
      const fs = createTestFs();
      fs.mkdir('/home/admin/newdir');
      const node = fs.getNode('/home/admin/newdir');
      assert.equal(node?.type, 'directory');
    });

    it('should throw if directory exists', () => {
      const fs = createTestFs();
      assert.throws(() => fs.mkdir('/etc'), /File exists/);
    });
  });

  describe('rm', () => {
    it('should remove file', () => {
      const fs = createTestFs();
      fs.rm('/home/admin/user.txt');
      assert.equal(fs.getNode('/home/admin/user.txt'), null);
    });

    it('should throw for non-existent file', () => {
      const fs = createTestFs();
      assert.throws(() => fs.rm('/nonexistent'), /No such file/);
    });

    it('should throw for non-empty directory', () => {
      const fs = createTestFs();
      assert.throws(() => fs.rm('/etc'), /Directory not empty/);
    });
  });

  describe('ls', () => {
    it('should list directory contents', () => {
      const fs = createTestFs();
      const items = fs.ls('/etc');
      assert.equal(items.length, 2);
      assert.ok(items.some((i) => i.name === 'passwd'));
      assert.ok(items.some((i) => i.name === 'hosts'));
    });

    it('should list root', () => {
      const fs = createTestFs();
      const items = fs.ls('/');
      assert.equal(items.length, 3);
    });
  });

  describe('exists', () => {
    it('should return true for existing path', () => {
      const fs = createTestFs();
      assert.equal(fs.exists('/etc/passwd'), true);
    });

    it('should return false for non-existent path', () => {
      const fs = createTestFs();
      assert.equal(fs.exists('/nonexistent'), false);
    });
  });

  describe('resolvePath', () => {
    it('should resolve absolute path', () => {
      const fs = createTestFs();
      assert.equal(fs.resolvePath('/etc/passwd'), '/etc/passwd');
    });

    it('should resolve relative to cwd', () => {
      const fs = createTestFs();
      fs.setCurrentDirectory('/home');
      assert.equal(fs.resolvePath('admin'), '/home/admin');
    });

    it('should resolve ..', () => {
      const fs = createTestFs();
      fs.setCurrentDirectory('/home/admin');
      assert.equal(fs.resolvePath('..'), '/home');
    });

    it('should resolve ~', () => {
      const fs = createTestFs();
      assert.equal(fs.resolvePath('~/user.txt'), '/home/user.txt');
    });
  });

  describe('getAllPaths', () => {
    it('should return all file paths', () => {
      const fs = createTestFs();
      const paths = fs.getAllPaths();
      assert.ok(paths.includes('/etc/passwd'));
      assert.ok(paths.includes('/home/admin/user.txt'));
      assert.ok(paths.includes('/var/www/index.html'));
    });
  });

  describe('clone', () => {
    it('should create independent copy', () => {
      const fs = createTestFs();
      const clone = fs.clone();
      clone.writeFile('/etc/passwd', 'modified');
      assert.equal(fs.readFile('/etc/passwd'), 'root:x:0:0:root:/root:/bin/bash\nadmin:x:1000:1000::/home/admin:/bin/bash');
      assert.equal(clone.readFile('/etc/passwd'), 'modified');
    });
  });
});
