"""Joins the loop frames into one small MP4 with Blender's own encoder.
Usage: blender -b --python art/loop.py -- FRAMES_DIR OUT.mp4 [FPS]"""
import sys
import bpy

frames, target, *rest = sys.argv[sys.argv.index('--') + 1:]
fps = int(rest[0]) if rest else 16
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
size = bpy.data.images.load(f'{frames}/f000.png').size
r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage, r.fps = size[0], size[1], 100, fps
scene.view_settings.view_transform = 'Standard'
strips = scene.sequence_editor_create().strips
clip = strips.new_image('loop', f'{frames}/f000.png', 1, 1)
for i in range(1, 60):
    clip.elements.append(f'f{i:03d}.png')
clip.frame_final_duration = 60
scene.frame_start, scene.frame_end = 1, 60
if hasattr(r.image_settings, 'media_type'):
    r.image_settings.media_type = 'VIDEO'
r.image_settings.file_format = 'FFMPEG'
r.ffmpeg.format, r.ffmpeg.codec = 'MPEG4', 'H264'
r.ffmpeg.constant_rate_factor = 'MEDIUM'
r.ffmpeg.ffmpeg_preset = 'BEST'
r.ffmpeg.gopsize = 30
r.ffmpeg.audio_codec = 'NONE'
r.filepath = target
r.use_file_extension = False
bpy.ops.render.render(animation=True)
