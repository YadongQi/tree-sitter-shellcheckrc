/**
 * @file tree-sitter grammar for shellcheckrc files
 * @author kpbaks <kristoffer.pbs@tuta.io>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar({
  name: "shellcheckrc",

  extras: $ => [
    $._whitespace,
    $.comment,
  ],
  // extras: $ => [
  //   $.comment,
  //   /[ \t\n\r]+/,
  // ],
  // word: $ => $.identifier,

  // conflicts: $ => [
  //   [$._value, $.rule_id_list]
  // ],
  rules: {
    shellcheckrc_file: $ => repeat($._directive),
    directive: $ => seq(
      field("key", $.directive_name),
      token.immediate("="),
      field("value", $._value)
    ),

    _directive: $ => choice(
      $.disable_directive,
      $.enable_directive,
      $.extended_analysis_directive,
      $.external_sources_directive,
      $.source_directive,
      $.source_path_directive,
      $.shell_directive,
    ),

    _disable_value: $ => choice(
      $.all,
      $._rule_id_list,
      $.rule_id_range
    ),
    disable_directive: $ => seq("disable", token.immediate("="), $._disable_value),
    enable_directive: $ => seq("enable", token.immediate("="), choice($.all, $.identifier)),
    extended_analysis_directive: $ => seq("extended-analysis", token.immediate("="), $.boolean),
    external_sources_directive: $ => seq("external-sources", token.immediate("="), $.boolean),
    _source_value: $ => choice($.string, $.identifier),
    source_directive: $ => seq("source", token.immediate("="), $._source_value),
    source_path_directive: $ => seq("source-path", token.immediate("="), $._source_value),
    shell_directive: $ => seq("shell", token.immediate("="), $.shell),

    all: _ => token(prec(5, "all")),
    SCRIPTDIR: _ => token(prec(5, "SCRIPTDIR")),

    directive_name: _ => choice(
      "disable",
      "enable",
      "extended-analysis",
      "external-sources",
      "source",
      "source-path",
      "shell"
    ),

    shell: _ => choice("sh", "bash", "dash", "ksh", "busybox"),

    _value: $ => choice(
      // $.rule_id_list,
      // $.rule_id_range,
      $.rule_id,
      $.boolean,
      $.string,
      $.identifier,
    ),

    // Disables a comma separated list of error codes for the following command.  The command  can  be  a
    // simple  command like echo foo, or a compound command like a function definition, subshell block or
    // loop.  A range can be be specified with a dash, e.g.  disable=SC3000-SC4000 to exclude 3xxx.   All
    // warnings can be disabled with disable=all.
    integer: _ => /[0-9]+/,
    // TODO:
    rule_id: $ => seq(token.immediate(token(prec(10, "SC"))), field("id", $.integer)),
    // rule_id: $ => token(prec(1, seq(token.immediate("SC"), $.integer))),
    // rule_id_list: $ => seq($.rule_id, prec.right(3, repeat(seq(token.immediate(","), $.rule_id)))),
    _rule_id_list: $ => seq(
      $.rule_id,
      repeat(seq(token.immediate(","), $.rule_id))
    ),

    rule_id_range: $ => prec(2,
      seq(
        field("from", $.rule_id),
        token.immediate("-"),
        field("to", $.rule_id),
      ),
    ),

    // all is special in this context
    // `enable=all`
    // SCRIPTDIR is a special variable

    boolean: _ => choice("true", "false"),
    // identifier: _ => /[a-z-]+/,
    string: _ => prec(1, choice(
      seq("'", /[^']*/, "'"),
      seq('"', /[^"]*/, '"')
    )),
    // string_content:

    // quoted_string:

    // value: _ => /.+/,
    // identifier: _ => /[^ \r\n]+/,
    identifier: _ => prec(-9, /[a-zA-Z0-9-_./]+/),
    // identifier: _ => /[^ \t\n\r"=#,;'-]+/ ,

    comment: _ => seq("#", /.*/),
    _whitespace: _ => /[ \t\r\n]+/,
  }
});
