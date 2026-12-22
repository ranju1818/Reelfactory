"""Runs a Blender script when Blender is installed as a Python module: python bpy_run.py <file.blend or -> <script.py> -- <the script's own options>"""
import os
import runpy
import sys

import bpy

blend, script = sys.argv[1:3]
if blend == "-":
    bpy.ops.wm.read_factory_settings()
else:
    bpy.ops.wm.open_mainfile(filepath=os.path.abspath(blend))
sys.argv = [script] + sys.argv[3:]
runpy.run_path(os.path.abspath(script), run_name="__main__")
