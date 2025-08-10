
(comment) @comment

(directive_name) @keyword
(boolean) @constant.builtin.boolean
(integer) @constant.numeric.integer

[
  "="
  "-"
] @operator

(string) @string

; enable=all
; source-path=SCRIPTDIR

(directive
  key: (directive_name) @keyword (#any-of? @keyword "source" "source-path"))
