/*
 * Copyright (c) 2018, Joyent, Inc. and assert-plus authors
 */

var assert = require('assert');
var test = require('tape');


///--- Globals

var regularExport;
var ndebugExport;


///--- Tests

test('simulated import', function (t) {
    t.ifError(process.env.NODE_NDEBUG, 'run with NDEBUG off');

    regularExport = require('../');
    t.ok(regularExport);

    /* fake setting NODE_NDEBUG */
    ndebugExport = regularExport._setExports(true);
    t.end();
});

test('assertions suppressed via ndebug', function (t) {
    t.throws(function () {
        regularExport.fail('fail!');
    });

    t.doesNotThrow(function () {
        ndebugExport.fail('fail!');
    });
    t.end();
});

function freshImport() {
    var path = require.resolve('../');
    delete require.cache[path];
    var mod = require('../');
    delete require.cache[path];
    return (mod);
}

test('_setExports(true) suppresses the bare assert', function (t) {
    t.throws(function () {
        regularExport(false, 'fail!');
    });

    t.doesNotThrow(function () {
        ndebugExport(false, 'fail!');
    });
    t.end();
});

test('NODE_NDEBUG in the environment suppresses assertions', function (t) {
    process.env.NODE_NDEBUG = '1';
    var mod = freshImport();
    delete process.env.NODE_NDEBUG;

    t.doesNotThrow(function () {
        mod(false, 'fail!');
        mod.string(1, 'arg');
        mod.fail('fail!');
    });
    t.end();
});

test('_setExports(false) overrides NODE_NDEBUG', function (t) {
    process.env.NODE_NDEBUG = '1';
    var mod = freshImport()._setExports(false);
    delete process.env.NODE_NDEBUG;

    t.throws(function () {
        mod(false, 'fail!');
    });
    t.throws(function () {
        mod.string(1, 'arg');
    });
    t.end();
});

test('NODE_NDEBUG wins over an inherited property', function (t) {
    Object.prototype.NODE_NDEBUG = '';
    process.env.NODE_NDEBUG = '1';
    var mod;
    try {
        mod = freshImport();
    } finally {
        delete Object.prototype.NODE_NDEBUG;
        delete process.env.NODE_NDEBUG;
    }

    t.doesNotThrow(function () {
        mod.string(1, 'arg');
    });
    t.end();
});

test('empty NODE_NDEBUG leaves assertions on', function (t) {
    process.env.NODE_NDEBUG = '';
    var mod = freshImport();
    delete process.env.NODE_NDEBUG;

    t.throws(function () {
        mod.string(1, 'arg');
    });
    t.end();
});

test('inherited NODE_NDEBUG property is ignored', function (t) {
    Object.prototype.NODE_NDEBUG = '1';
    var mod;
    try {
        mod = freshImport();
    } finally {
        delete Object.prototype.NODE_NDEBUG;
    }

    t.throws(function () {
        mod(false, 'fail!');
    });
    t.throws(function () {
        mod.string(1, 'arg');
    });
    t.throws(function () {
        mod.fail('fail!');
    });
    t.end();
});
