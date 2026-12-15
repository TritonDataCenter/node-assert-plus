/*
 * Copyright (c) 2018, Joyent, Inc. and assert-plus authors
 */

var assert = require('assert');
var fs = require('fs');
var Module = require('module');
var test = require('tape');


///--- Helpers

function strictImport() {
    var file = require.resolve('../');
    var mod = new Module(file, module);
    mod.filename = file;
    mod.paths = module.paths;
    mod._compile('"use strict";\n' + fs.readFileSync(file, 'utf8'), file);
    return (mod.exports);
}

function thrownBy(fn) {
    try {
        fn();
    } catch (e) {
        return (e);
    }
    return (undefined);
}


///--- Tests

test('strict mode failures throw AssertionError at the caller', function (t) {
    var strict = strictImport();
    var calls = [
        function failingCaller() { strict(false, 'arg'); },
        function failingCaller() { strict.string(1, 'arg'); },
        function failingCaller() { strict.optionalString(1, 'arg'); },
        function failingCaller() { strict.arrayOfString('a', 'arg'); },
        function failingCaller() { strict.arrayOfString([1], 'arg'); },
        function failingCaller() { strict.optionalArrayOfString('a', 'arg'); },
        function failingCaller() { strict.optionalArrayOfString([1], 'arg'); }
    ];

    calls.forEach(function (fn) {
        var err = thrownBy(fn);
        t.ok(err instanceof assert.AssertionError, String(err));
        var frame = err.stack.split('\n')[1];
        t.ok(/failingCaller/.test(frame), frame);
    });
    t.end();
});

test('stack starts at the caller', function (t) {
    var plus = require('../');
    var err = thrownBy(function failingCaller() {
        plus.string(1, 'arg');
    });
    var frame = err.stack.split('\n')[1];
    t.ok(/failingCaller/.test(frame), frame);

    err = thrownBy(function failingCaller() {
        plus(false, 'arg');
    });
    frame = err.stack.split('\n')[1];
    t.ok(/failingCaller/.test(frame), frame);
    t.end();
});
