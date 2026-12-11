import sys, runpy
sys.argv = ["x", "--"] + sys.argv[1:]
runpy.run_path("/home/claude/render/scene.py")
